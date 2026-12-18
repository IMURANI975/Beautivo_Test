import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org';
const MIN_REQUEST_INTERVAL_MS = 1100;
const SERVICE_AREA_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

let lastRequestAt = 0;
let requestQueue = Promise.resolve();
const serviceAreaCenterCache = new Map();

async function requestNominatim(path) {
  const request = requestQueue.then(async () => {
    const delay = Math.max(0, lastRequestAt + MIN_REQUEST_INTERVAL_MS - Date.now());
    if (delay) {
      await new Promise((resolve) => setTimeout(resolve, delay));
    }

    lastRequestAt = Date.now();

    let response;
    try {
      response = await fetch(`${NOMINATIM_URL}${path}`, {
        headers: {
          Accept: 'application/json',
          'User-Agent': `Beautivo/1.0 (${env.clientUrl})`,
        },
        signal: AbortSignal.timeout(10000),
      });
    } catch (error) {
      console.error(
        '[Location geocoding] Nominatim request failed:',
        error?.cause?.code || error?.code || error?.name || 'Unknown error',
      );
      throw new AppError('The location service could not be reached. Please try again.', 503, 'LOCATION_PROVIDER_UNAVAILABLE');
    }

    if (!response.ok) {
      console.error('[Location geocoding] Nominatim returned HTTP status:', response.status);
      throw new AppError('The location service is temporarily unavailable. Please try again.', 503, 'LOCATION_PROVIDER_UNAVAILABLE');
    }

    try {
      return await response.json();
    } catch (error) {
      console.error('[Location geocoding] Nominatim returned invalid JSON:', error?.name || 'Unknown error');
      throw new AppError('The location service returned an invalid response. Please try again.', 502, 'LOCATION_PROVIDER_INVALID_RESPONSE');
    }
  });

  requestQueue = request.catch(() => undefined);
  return request;
}

export async function searchWorkplaceLocations(query) {
  const parameters = new URLSearchParams({
    q: query,
    format: 'jsonv2',
    addressdetails: '1',
    limit: '5',
  });
  const results = await requestNominatim(`/search?${parameters.toString()}`);

  if (!Array.isArray(results)) {
    throw new AppError('The location service returned an invalid response. Please try again.', 502, 'LOCATION_PROVIDER_INVALID_RESPONSE');
  }

  return results
    .filter((result) => (
      result &&
      typeof result.display_name === 'string' &&
      result.display_name.trim() !== '' &&
      result.lat != null &&
      result.lon != null &&
      result.lat !== '' &&
      result.lon !== '' &&
      Number.isFinite(Number(result.lat)) &&
      Number.isFinite(Number(result.lon)) &&
      Number(result.lat) >= -90 &&
      Number(result.lat) <= 90 &&
      Number(result.lon) >= -180 &&
      Number(result.lon) <= 180
    ))
    .map((result) => ({
      id: `${result.osm_type || 'place'}-${result.osm_id || result.place_id || result.display_name}`,
      name: result.display_name,
      latitude: Number(result.lat),
      longitude: Number(result.lon),
    }));
}

export async function findPublicServiceAreaMapCenter(serviceArea) {
  const cacheKey = serviceArea.trim().toLocaleLowerCase();
  const cached = serviceAreaCenterCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.center;
  }

  const [match] = await searchWorkplaceLocations(serviceArea);
  const center = match
    ? { latitude: match.latitude, longitude: match.longitude }
    : null;

  if (serviceAreaCenterCache.size >= 500) {
    const oldestCacheKey = serviceAreaCenterCache.keys().next().value;
    serviceAreaCenterCache.delete(oldestCacheKey);
  }
  serviceAreaCenterCache.set(cacheKey, {
    center,
    expiresAt: Date.now() + SERVICE_AREA_CACHE_TTL_MS,
  });

  return center;
}

export async function reverseGeocodeWorkplaceLocation(latitude, longitude) {
  const parameters = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
    format: 'jsonv2',
    addressdetails: '1',
  });
  const result = await requestNominatim(`/reverse?${parameters.toString()}`);

  const address = typeof result?.display_name === 'string' ? result.display_name.trim() : '';
  if (!address) {
    return null;
  }

  return { address: address.slice(0, 255) };
}
