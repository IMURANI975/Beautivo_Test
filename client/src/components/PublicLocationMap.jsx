import { useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import locationMapIcon from './locationMapIcon';

export default function PublicLocationMap({
  coordinates,
  label,
  displayAddress,
  showMarker = true,
}) {
  const [tileError, setTileError] = useState(false);

  return (
    <>
      {tileError ? (
        <p role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Map tiles could not be loaded. The location address and directions link are still available.
        </p>
      ) : null}
      <div
        aria-label={`${label} map preview`}
        className="mt-5 h-64 w-full overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 sm:h-80"
      >
        <MapContainer
          center={coordinates}
          zoom={showMarker ? 15 : 11}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            eventHandlers={{
              tileerror: () => setTileError(true),
            }}
          />
          {showMarker ? (
            <Marker position={coordinates} icon={locationMapIcon}>
              <Popup>{displayAddress}</Popup>
            </Marker>
          ) : null}
        </MapContainer>
      </div>
    </>
  );
}
