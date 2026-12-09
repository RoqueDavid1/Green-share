import { Link, useParams } from 'react-router-dom';
import { equipment, libraries } from '../data/mockData.js';

export default function EquipmentDetails() {
  const { id } = useParams();
  const item = equipment.find((e) => e.id === Number(id));

  if (!item) {
    return (
      <section>
        <p>Equipment not found.</p>
        <Link to="/worker">Back to search</Link>
      </section>
    );
  }

  const library = libraries.find((l) => l.id === item.libraryId);
  const inStock = item.available > 0;

  return (
    <section>
      <Link to="/worker">&larr; Back to search</Link>
      <h1>{item.name}</h1>
      <p>{item.description}</p>
      <ul>
        <li>Category: {item.category}</li>
        <li>Condition: {item.condition}</li>
        <li>Library: {library?.name} ({library?.address})</li>
        <li>Availability: {item.available} of {item.quantity}</li>
      </ul>
      <button disabled={!inStock}>
        {inStock ? 'Reserve (coming next)' : 'Unavailable'}
      </button>
    </section>
  );
}