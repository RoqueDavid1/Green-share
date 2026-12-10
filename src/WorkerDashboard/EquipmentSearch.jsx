import { useMemo, useState } from 'react';
import { equipment } from '../data/mockData.js';
import SearchFilters from './SearchFilters.jsx';
import EquipmentList from './EquipmentList.jsx';

export default function EquipmentSearch() {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    libraryId: '',
    availableOnly: false,
  });

  const results = useMemo(() => {
    return equipment.filter((item) => {
      const matchesQuery = item.name.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = !filters.category || item.category === filters.category;
      const matchesLibrary = !filters.libraryId || item.libraryId === Number(filters.libraryId);
      const matchesStock = !filters.availableOnly || item.available > 0;

      return matchesQuery && matchesCategory && matchesLibrary && matchesStock;
    });
  }, [query, filters]);

  return (
    <section>
      <h1>Find Equipment</h1>

      <input
        type="search"
        placeholder="Search equipment..."
        aria-label="Search equipment"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ width: '100%', padding: '0.5rem' }}
      />

      <SearchFilters filters={filters} onChange={setFilters} />
      <EquipmentList items={results} />
    </section>
  );
}