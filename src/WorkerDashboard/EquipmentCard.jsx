import { Link } from 'react-router-dom';

export default function EquipmentCard({ item, libraries }) {
  const library = libraries.find(
    (location) =>
      String(location.id).trim() === String(item.libraryId ?? '').trim()
  );

  return (
    <article>
      <h3>{item.name}</h3>
      <p>Category: {item.category}</p>
      <p>Library: {library ? library.name : 'Unknown library'}</p>
      <p>Available: {item.available ?? 0}</p>
      <p>Total quantity: {item.quantity ?? 0}</p>

      <Link to={`/worker/equipment/${item.id}`}>
        View Details
      </Link>
    </article>
  );
}