import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import {
  reverseGeocodeMyWorkerLocation,
  searchMyWorkerLocations,
} from '../api/workers';
import locationMapIcon from './locationMapIcon';

const DEFAULT_CENTER = [-1.9441, 30.0619];

function MapViewport({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView(position, Math.max(map.getZoom(), 15));
    }
  }, [map, position]);

  return null;
}

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

export default function OpenStreetMapLocationPicker({ location, onLocationChange, onError }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [tileError, setTileError] = useState(false);
  const onLocationChangeRef = useRef(onLocationChange);
  const onErrorRef = useRef(onError);
  const reverseRequestId = useRef(0);

  useEffect(() => {
    onLocationChangeRef.current = onLocationChange;
    onErrorRef.current = onError;
  }, [onLocationChange, onError]);

  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);
  const hasCoordinates = location.latitude != null &&
    location.longitude != null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);
  const position = useMemo(
    () => (hasCoordinates ? [latitude, longitude] : null),
    [hasCoordinates, latitude, longitude],
  );

  useEffect(() => {
    const requestId = ++reverseRequestId.current;
    if (!position || location.address?.trim()) return undefined;

    let active = true;
    const timeoutId = setTimeout(() => {
      reverseGeocodeMyWorkerLocation(latitude, longitude)
        .then((result) => {
          if (!active || requestId !== reverseRequestId.current) return;
          if (!result?.address) {
            onErrorRef.current('Could not find an address for this pin. Enter the address below to continue.');
            return;
          }
          onErrorRef.current(null);
          onLocationChangeRef.current({ address: result.address, googlePlaceId: '' });
        })
        .catch(() => {
          if (active && requestId === reverseRequestId.current) {
            onErrorRef.current('Could not look up an address for this pin. Enter the address below to continue.');
          }
        });
    }, 350);

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [latitude, longitude, location.address, position]);

  async function handleSearch(event) {
    event.preventDefault();
    const searchText = query.trim();
    if (searchText.length < 3) {
      setSearchError('Enter at least 3 characters to search.');
      setResults([]);
      return;
    }

    setSearching(true);
    setSearchError(null);
    setResults([]);
    try {
      const matches = await searchMyWorkerLocations(searchText);
      setResults(matches);
      if (!matches.length) {
        setSearchError('No matching places found. Try a nearby street, building or area.');
      }
    } catch {
      setSearchError('Location search is temporarily unavailable. You can still select a pin on the map.');
    } finally {
      setSearching(false);
    }
  }

  function selectLocation(result) {
    onErrorRef.current(null);
    onLocationChangeRef.current({
      latitude: result.latitude,
      longitude: result.longitude,
      address: result.name.slice(0, 255),
      googlePlaceId: '',
    });
    setResults([]);
    setQuery(result.name);
    setSearchError(null);
  }

  function placePin(nextLatitude, nextLongitude) {
    onLocationChangeRef.current({
      latitude: nextLatitude,
      longitude: nextLongitude,
      address: '',
      googlePlaceId: '',
    });
  }

  return (
    <div className="space-y-3">
      <form onSubmit={handleSearch} className="flex flex-col items-end gap-2 sm:flex-row">
        <label className="block w-full sm:flex-1">
          <span className="text-sm font-medium text-gray-700">Search for a salon, building, street or area</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search for a location"
            autoComplete="off"
            className="mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
        </label>
        <button
          type="submit"
          disabled={searching}
          className="w-full rounded-full border border-brand-200 bg-white px-5 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 disabled:opacity-50 sm:w-auto"
        >
          {searching ? 'Searching…' : 'Search'}
        </button>
      </form>

      {searchError ? (
        <p role="status" className="text-sm text-amber-700">{searchError}</p>
      ) : null}
      {results.length ? (
        <ul aria-label="Location search suggestions" className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-gray-200 bg-white p-2">
          {results.map((result) => (
            <li key={result.id}>
              <button
                type="button"
                onClick={() => selectLocation(result)}
                className="w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-brand-50"
              >
                {result.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {tileError ? (
        <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Map tiles could not be loaded. You can still search for a place or enter its address.
        </p>
      ) : null}
      <div aria-label="Select your workplace on the map" className="h-72 w-full overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 sm:h-96">
        <MapContainer
          center={position || DEFAULT_CENTER}
          zoom={position ? 15 : 6}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            eventHandlers={{
              tileerror: () => setTileError(true),
            }}
          />
          <MapViewport position={position} />
          <MapClickHandler onSelect={placePin} />
          {position ? (
            <Marker
              position={position}
              icon={locationMapIcon}
              draggable
              eventHandlers={{
                dragend(event) {
                  const nextPosition = event.target.getLatLng();
                  placePin(nextPosition.lat, nextPosition.lng);
                },
              }}
            >
              <Popup>{location.address || 'Selected location'}</Popup>
            </Marker>
          ) : null}
        </MapContainer>
      </div>
      <p className="text-xs text-gray-500">
        Search and choose a result, click the map, or drag the marker to refine the pin.
      </p>
    </div>
  );
}
