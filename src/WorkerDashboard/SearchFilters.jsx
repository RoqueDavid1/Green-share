import { libraries, categories } from '../data/mockData.js';

export default function SearchFilters({ filters, onChange }) {
  const updateFilter = (name, value) => {
    onChange({
      ...filters,
      [name]: value,
    });
  };

  return (
    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', margin: '1rem 0' }}>
      <label>
        Equipment category:
        <select
          value={filters.category}
          onChange={(e) => updateFilter('category', e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label>
        Library:
        <select
          value={filters.libraryId}
          onChange={(e) => updateFilter('libraryId', e.target.value)}
        >
          <option value="">All libraries</option>
          {libraries.map((library) => (
            <option key={library.id} value={library.id}>
              {library.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        <input
          type="checkbox"
          checked={filters.availableOnly}
          onChange={(e) => updateFilter('availableOnly', e.target.checked)}
        />
        Show available equipment only
      </label>
    </div>
  );
}