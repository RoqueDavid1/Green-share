import { libraries } from '../data/mockData.js';

export default function EquipmentCard({ item }) {
  const library = libraries.find(
    (location) => location.id === item.libraryId
  );

  return (
    <article
      style={{
        border: '1px solid #ddd',
        borderRadius: '8px',
        padding: '1rem',
        backgroundColor: '#fff',
      }}
    >
      <h2>{item.name}</h2>

      <p><strong>Category:</strong> {item.category}</p>

      <p>
        <strong>Library:</strong>{' '}
        {library ? library.name : 'Unknown library'}
      </p>

      <p><strong>Total quantity:</strong> {item.quantity}</p>

      <p><strong>Available:</strong> {item.available}</p>

      <p><strong>Condition:</strong> {item.condition}</p>

      <p>{item.description}</p>

      <p
        style={{
          fontWeight: 'bold',
          color: item.available > 0 ? 'green' : 'red',
        }}
      >
        {item.available > 0
          ? 'Available for borrowing'
          : 'Currently unavailable'}
      </p>
    </article>
  );
}
