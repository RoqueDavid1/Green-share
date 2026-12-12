import LocationPopup from './LocationPopup.jsx';
import { Marker, Popup } from 'react-leaflet';

export default function MapMarker({ library, equipment }) {
  return (
    <Marker position={[library.lat, library.lng]}>
      <Popup>
  <LocationPopup
    library={library}
    equipment={equipment}
  />
</Popup>
    </Marker>
  );
}