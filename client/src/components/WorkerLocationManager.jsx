import { lazy, Suspense, useEffect, useState } from 'react';
import {
  createMyWorkerLocation,
  deleteMyWorkerLocation,
  fetchMyWorkerLocation,
  updateMyWorkerLocation,
} from '../api/workers';
import LocationMapErrorBoundary from './LocationMapErrorBoundary';

const OpenStreetMapLocationPicker = lazy(() => import('./OpenStreetMapLocationPicker'));

const EMPTY_LOCATION = {
  locationType: 'salon',
  address: '',
  serviceArea: '',
  latitude: null,
  longitude: null,
  googlePlaceId: '',
  isPublic: false,
};

const LOCATION_LABELS = {
  salon: 'Salon',
  home_service: 'Home service',
  mobile_service: 'Mobile service',
};

function toLocationPayload(location) {
  if (location.locationType === 'home_service') {
    return {
      locationType: location.locationType,
      serviceArea: location.serviceArea.trim(),
      isPublic: location.isPublic,
    };
  }

  return {
    locationType: location.locationType,
    address: location.address.trim(),
    latitude: Number(location.latitude),
    longitude: Number(location.longitude),
    googlePlaceId: location.googlePlaceId || null,
    isPublic: location.isPublic,
  };
}

export default function WorkerLocationManager() {
  const [location, setLocation] = useState(EMPTY_LOCATION);
  const [hasLocation, setHasLocation] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let active = true;
    fetchMyWorkerLocation()
      .then((savedLocation) => {
        if (!active || !savedLocation) return;
        setLocation({ ...EMPTY_LOCATION, ...savedLocation });
        setHasLocation(true);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function updateLocation(fields) {
    setLocation((current) => ({ ...current, ...fields }));
  }

  function handleLocationTypeChange(locationType) {
    setLocation((current) => ({
      ...EMPTY_LOCATION,
      locationType,
      isPublic: current.isPublic,
    }));
    setError(null);
    setNotice(null);
  }

  function useCurrentLocation() {
    setError(null);
    setNotice(null);
    if (!navigator.geolocation) {
      setError('Your browser does not support location access. Search for or place your location on the map.');
      return;
    }

    setLocating(true);
    try {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          updateLocation({
            latitude: coords.latitude,
            longitude: coords.longitude,
            address: '',
            googlePlaceId: '',
          });
          setLocating(false);
        },
        (geolocationError) => {
          const message = geolocationError.code === geolocationError.PERMISSION_DENIED
            ? 'Location permission was denied. Allow location access in your browser or choose a location on the map.'
            : geolocationError.code === geolocationError.TIMEOUT
              ? 'Your current location could not be found in time. Try again or choose a location on the map.'
              : 'Your current location is unavailable. Choose a location on the map instead.';
          setError(message);
          setLocating(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
      );
    } catch {
      setError('Location access could not be started. Search for or place your location on the map instead.');
      setLocating(false);
    }
  }

  async function handleSave(event) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (
      location.locationType !== 'home_service' &&
      (!location.address.trim() || location.latitude == null || location.longitude == null ||
        !Number.isFinite(Number(location.latitude)) ||
        !Number.isFinite(Number(location.longitude)))
    ) {
      setError('Choose a map location and provide its address before saving.');
      return;
    }
    if (location.locationType === 'home_service' && !location.serviceArea.trim()) {
      setError('Enter the general area where you provide home services.');
      return;
    }

    setSaving(true);
    try {
      const payload = toLocationPayload(location);
      const saved = hasLocation
        ? await updateMyWorkerLocation(payload)
        : await createMyWorkerLocation(payload);
      setLocation({ ...EMPTY_LOCATION, ...saved });
      setHasLocation(true);
      setNotice('Location saved.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setError(null);
    setNotice(null);
    setSaving(true);
    try {
      await deleteMyWorkerLocation();
      setLocation(EMPTY_LOCATION);
      setHasLocation(false);
      setNotice('Location removed.');
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="rounded-3xl border border-gray-200 bg-white p-6 text-sm text-gray-500">Loading your location…</p>;
  }

  const isHomeService = location.locationType === 'home_service';
  const inputClass = 'mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200';

  return (
    <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">My Location</p>
        <h2 className="mt-1 text-xl font-semibold text-gray-900">Where customers can find you</h2>
        <p className="mt-2 text-sm text-gray-600">
          Add one primary workplace. Your location is private until you choose to make it public.
        </p>
      </div>

      {error ? (
        <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : null}
      {notice ? (
        <div role="status" className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {notice}
        </div>
      ) : null}

      <form onSubmit={handleSave} className="space-y-6">
        <label className="block">
          <span className="text-sm font-medium text-gray-700">Location type</span>
          <select
            value={location.locationType}
            onChange={(event) => handleLocationTypeChange(event.target.value)}
            className={inputClass}
          >
            {Object.entries(LOCATION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>

        {isHomeService ? (
          <label className="block">
            <span className="text-sm font-medium text-gray-700">General service area</span>
            <input
              required
              maxLength={255}
              value={location.serviceArea || ''}
              onChange={(event) => updateLocation({ serviceArea: event.target.value })}
              placeholder="e.g. Kigali, Kicukiro and nearby areas"
              className={inputClass}
            />
            <span className="mt-2 block text-xs text-gray-500">
              Do not enter your home address. Exact coordinates and street addresses are not collected for this option.
            </span>
          </label>
        ) : (
          <>
            <LocationMapErrorBoundary
              fallback={(
                <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  The map could not be loaded. You can still enter the address or use GPS.
                </p>
              )}
            >
              <Suspense fallback={<p role="status" className="text-sm text-gray-500">Loading map…</p>}>
                <OpenStreetMapLocationPicker
                  location={location}
                  onLocationChange={(fields) => updateLocation(fields)}
                  onError={setError}
                />
              </Suspense>
            </LocationMapErrorBoundary>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Selected address</span>
              <input
                required
                maxLength={255}
                value={location.address || ''}
                onChange={(event) => updateLocation({ address: event.target.value })}
                placeholder="Select a result, pin the map or enter the address"
                className={inputClass}
              />
            </label>
            {location.latitude != null && location.longitude != null ? (
              <p className="text-xs text-gray-500">
                Pin: {Number(location.latitude).toFixed(6)}, {Number(location.longitude).toFixed(6)}
              </p>
            ) : null}
            <button
              type="button"
              onClick={useCurrentLocation}
              disabled={locating}
              className="rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 disabled:opacity-50"
            >
              {locating ? 'Finding your location…' : 'Use My Current Location'}
            </button>
          </>
        )}

        <label className="flex items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
          <input
            type="checkbox"
            checked={location.isPublic}
            onChange={(event) => updateLocation({ isPublic: event.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-400"
          />
          <span>
            <span className="block text-sm font-semibold text-gray-800">Show this location on my public profile</span>
            <span className="mt-1 block text-xs text-gray-600">
              {isHomeService
                ? 'Only your service area will be shown; no home address or coordinates are stored or shared.'
                : 'Customers can see the address, map preview and a Google Maps directions link.'}
            </span>
          </span>
        </label>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
          >
            {saving ? 'Saving…' : hasLocation ? 'Update Location' : 'Save Location'}
          </button>
          {hasLocation ? (
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving}
              className="rounded-full border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Remove location
            </button>
          ) : null}
        </div>
      </form>
    </section>
  );
}
