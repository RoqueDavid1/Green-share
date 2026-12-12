import MapMarker from './MapMarker.jsx';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';


export default function MapView({ libraries, equipment }) {
  return (
    <div>
      <h2>Community Libraries Map</h2>

      <MapContainer
        center={[50.9097, -1.4044]}
        zoom={13}
        style={{ height: '500px', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {libraries.map((library) => (
  <MapMarker
    key={library.id}
    library={library}
    equipment={equipment}
  />
))}
      </MapContainer>
    </div>
  );
}