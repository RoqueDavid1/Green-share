import MapMarker from './MapMarker.jsx';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import { useEffect } from 'react';
import 'leaflet/dist/leaflet.css';

function FitMapToLibraries({ libraries }) {
  const map = useMap();

  useEffect(() => {
    if (libraries.length > 0) {
      const positions = libraries.map((library) => [
        Number(library.lat),
        Number(library.lng)
      ]);

      map.fitBounds(positions, { padding: [50, 50] });
    }
  }, [libraries, map]);

  return null;
}

export default function MapView({ libraries = [], equipment = [] }) {
  const validLibraries = libraries.filter(
    (library) =>
      Number.isFinite(Number(library.lat)) &&
      Number.isFinite(Number(library.lng)) &&
      library.lat !== '' &&
      library.lng !== '' &&
      library.lat !== null &&
      library.lng !== null
  );

  return (
    <div>
      <h2>Community Libraries Map</h2>

      <MapContainer
        center={[50.9097, -1.4044]}
        zoom={13}
        style={{ height: '380px', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {validLibraries.map((library) => (
          <MapMarker
            key={library.id}
            library={library}
            equipment={equipment}
          />
        ))}

        <FitMapToLibraries libraries={validLibraries} />
      </MapContainer>
    </div>
  );
}
