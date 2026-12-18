import {
  addWorkerLocation,
  editWorkerLocation,
  getMyWorkerLocation,
  getPublicLocation,
  removeWorkerLocation,
} from '../services/workerLocationService.js';
import {
  findPublicServiceAreaMapCenter,
  reverseGeocodeWorkplaceLocation,
  searchWorkplaceLocations,
} from '../services/locationGeocodingService.js';
import { ValidationError } from '../utils/errors.js';

function getCoordinate(value, field, min, max) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ValidationError('Invalid coordinates', [
      { field, message: `${field} must be a valid coordinate` },
    ]);
  }

  const coordinate = Number(value);
  if (!Number.isFinite(coordinate) || coordinate < min || coordinate > max) {
    throw new ValidationError('Invalid coordinates', [
      { field, message: `${field} must be between ${min} and ${max}` },
    ]);
  }

  return coordinate;
}

export async function getMyLocation(req, res) {
  const location = await getMyWorkerLocation(req.user.workerProfileId);
  res.json({ success: true, data: location });
}

export async function createMyLocation(req, res) {
  const location = await addWorkerLocation(req.user.workerProfileId, req.validatedLocation);
  res.status(201).json({ success: true, data: location });
}

export async function updateMyLocation(req, res) {
  const location = await editWorkerLocation(req.user.workerProfileId, req.validatedLocation);
  res.json({ success: true, data: location });
}

export async function deleteMyLocation(req, res) {
  const result = await removeWorkerLocation(req.user.workerProfileId);
  res.json({ success: true, data: result });
}

export async function searchMyLocation(req, res) {
  const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (query.length < 3 || query.length > 200) {
    throw new ValidationError('Invalid location search', [
      { field: 'q', message: 'Search text must be between 3 and 200 characters' },
    ]);
  }

  const results = await searchWorkplaceLocations(query);
  res.json({ success: true, data: results });
}

export async function reverseGeocodeMyLocation(req, res) {
  const latitude = getCoordinate(req.query.lat, 'latitude', -90, 90);
  const longitude = getCoordinate(req.query.lon, 'longitude', -180, 180);
  const result = await reverseGeocodeWorkplaceLocation(latitude, longitude);
  res.json({ success: true, data: result });
}

export async function getPublicLocationByWorkerId(req, res) {
  const location = await getPublicLocation(req.params.id);
  res.json({ success: true, data: location });
}

export async function getPublicServiceAreaMapCenter(req, res) {
  const location = await getPublicLocation(req.params.id);
  if (!location || location.locationType !== 'home_service' || !location.serviceArea) {
    res.json({ success: true, data: null });
    return;
  }

  const center = await findPublicServiceAreaMapCenter(location.serviceArea);
  res.json({ success: true, data: center });
}
