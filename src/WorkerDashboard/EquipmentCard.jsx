import { Link } from 'react-router-dom';

export default function EquipmentCard({ item, libraries, publicMode = false }) {
  const library = libraries.find(
    (location) =>
      String(location.id).trim() === String(item.libraryId ?? '').trim()
  );

  return (
    <article
  style={{
    padding: '10px',
    marginBottom: '8px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '14px',
    lineHeight: '1.3'
  }}
>
  <h3 style={{ fontSize: '16px', margin: '0 0 6px' }}>
    {item.name}
  </h3>

  <p style={{ margin: '3px 0' }}>Category: {item.category}</p>
  <p style={{ margin: '3px 0' }}>Library: {library ? library.name : 'Unknown library'}</p>
  <p style={{ margin: '3px 0' }}>Available: {item.available ?? 0}</p>
  <p style={{ margin: '3px 0' }}>Total quantity: {item.quantity ?? 0}</p>

  <Link to={`${publicMode ? '/equipment' : '/worker/equipment'}/${item.id}`}>
    View Details
  </Link>
</article>
  );
}