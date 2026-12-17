import { useEffect, useMemo, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase.js';
import SearchFilters from './SearchFilters.jsx';
import EquipmentList from './EquipmentList.jsx';
import MapView from '../SharedComponents/MapView/Mapview';

export default function EquipmentSearch({ publicMode = false }) {
  const [equipment, setEquipment] = useState([]);
  const [libraries, setLibraries] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    category: '',
    libraryId: '',
    availableOnly: false,
  });

  useEffect(() => {
    const loadEquipment = async () => {
      try {
        setLoading(true);
        setError('');

        const [equipmentSnapshot, librariesSnapshot] = await Promise.all([
  getDocs(collection(db, 'equipment')),
  getDocs(collection(db, 'libraries'))
]);

const equipmentData = equipmentSnapshot.docs.map((document) => ({
  ...document.data(),
  id: document.id,
}));

const librariesData = librariesSnapshot.docs.map((document) => ({
  ...document.data(),
  id: document.id,
}));

setEquipment(equipmentData);
setLibraries(librariesData);
      } catch (err) {
        console.error('Error loading equipment:', err);
        setError('Could not load equipment. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadEquipment();
  }, []);

  const results = useMemo(() => {
    return equipment.filter((item) => {
      const searchText = query.toLowerCase();

  const matchesQuery =
  (item.name ?? '').toLowerCase().includes(searchText) ||
  (item.description ?? '').toLowerCase().includes(searchText);

      const matchesCategory =
        !filters.category || item.category === filters.category;

      const matchesLibrary =
        !filters.libraryId ||
        String(item.libraryId ?? '').trim() === String(filters.libraryId).trim();

      const matchesStock =
        !filters.availableOnly || Number(item.available ?? 0) > 0;

      return (
        matchesQuery &&
        matchesCategory &&
        matchesLibrary &&
        matchesStock
      );
    });
  }, [equipment, query, filters]);

  if (loading) {
    return <p>Loading equipment...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <section>
      <h1>Find Equipment</h1>

      <input
        type="search"
        placeholder="Search equipment..."
        aria-label="Search equipment"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{
  display: 'block',
  width: '100%',
  padding: '12px',
  margin: '15px 0',
  border: '2px solid black',
  borderRadius: '5px',
  backgroundColor: 'white',
  color: 'black'
}}
      />

      <SearchFilters
  filters={filters}
  onChange={setFilters}
  libraries={libraries}
/>

<EquipmentList
  items={results}
  libraries={libraries}
  publicMode={publicMode}
/>

<MapView libraries={libraries} equipment={results} />
    </section>
  );
}
