import { lazy, Suspense, useEffect, useState } from 'react';
import { fetchPublicServiceAreaMapCenter } from '../api/workers';
import LocationMapErrorBoundary from './LocationMapErrorBoundary';

const LOCATION_LABELS = {
  salon: 'Salon',
  home_service: 'Home service area',
  mobile_service: 'Mobile service',
};

const PublicLocationMap = lazy(() => import('./PublicLocationMap'));

function getMapDestination(location) {
  if (location.locationType === 'home_service') {
    return encodeURIComponent(location.serviceArea);
  }
  return `${Number(location.latitude)},${Number(location.longitude)}`;
}

export default function PublicWorkerLocation({ location, workerId }) {
  const [serviceAreaMapState, setServiceAreaMapState] = useState({
    workerId: null,
    center: null,
    error: false,
  });

  useEffect(() => {
    if (location?.locationType !== 'home_service' || !workerId) return undefined;

    let active = true;
    fetchPublicServiceAreaMapCenter(workerId)
      .then((center) => {
        if (active) setServiceAreaMapState({ workerId, center, error: false });
      })
      .catch(() => {
        if (active) setServiceAreaMapState({ workerId, center: null, error: true });
      });

    return () => {
      active = false;
    };
  }, [location?.locationType, workerId]);

  if (!location) return null;

  const coordinates = location.locationType === 'home_service'
    ? null
    : [Number(location.latitude), Number(location.longitude)];
  if (
    location.locationType !== 'home_service' &&
    (
      location.latitude == null ||
      location.longitude == null ||
      !coordinates.every(Number.isFinite) ||
      !location.address
    )
  ) {
    return null;
  }

  const destination = getMapDestination(location);
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
  const label = LOCATION_LABELS[location.locationType] || 'Workplace';
  const displayAddress = location.locationType === 'home_service'
    ? location.serviceArea
    : location.address;

  return (
    <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">{label}</p>
          <h2 className="mt-1 text-xl font-semibold text-gray-900">Location</h2>
          <p className="mt-2 text-gray-600">{displayAddress}</p>
          {location.locationType === 'home_service' ? (
            <p className="mt-1 text-xs text-gray-500">General area only; exact residential details are private.</p>
          ) : null}
        </div>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          View on Google Maps
        </a>
      </div>
      {coordinates ? (
        <LocationMapErrorBoundary
          fallback={<p role="alert" className="mt-5 text-sm text-amber-700">Map preview could not be loaded. The address and directions link are still available.</p>}
        >
          <Suspense fallback={<p role="status" className="mt-5 text-sm text-gray-500">Loading map preview…</p>}>
            <PublicLocationMap
              coordinates={coordinates}
              label={label}
              displayAddress={displayAddress}
            />
          </Suspense>
        </LocationMapErrorBoundary>
      ) : serviceAreaMapState.workerId === workerId && serviceAreaMapState.center ? (
        <LocationMapErrorBoundary
          fallback={<p role="alert" className="mt-5 text-sm text-amber-700">The service-area map could not be loaded. No residential location is shown.</p>}
        >
          <Suspense fallback={<p role="status" className="mt-5 text-sm text-gray-500">Loading map preview…</p>}>
            <PublicLocationMap
              coordinates={[
                serviceAreaMapState.center.latitude,
                serviceAreaMapState.center.longitude,
              ]}
              label="Approximate public service area"
              showMarker={false}
            />
          </Suspense>
        </LocationMapErrorBoundary>
      ) : serviceAreaMapState.workerId !== workerId ? (
        <p role="status" className="mt-5 text-sm text-gray-500">Loading public service-area map…</p>
      ) : (
        <p role={serviceAreaMapState.error ? 'status' : undefined} className="mt-5 rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-sm text-gray-600">
          {serviceAreaMapState.error
            ? 'The public service-area map is unavailable right now. No residential address or map pin is displayed.'
            : 'A public-area map preview is unavailable. No residential address or map pin is displayed.'}
        </p>
      )}
    </section>
  );
}
