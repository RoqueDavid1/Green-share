import { Link } from 'react-router-dom';

export default function LocationPopup({ library, equipment }) {
  const libraryEquipment = equipment.filter(
    (item) =>
      String(item.libraryId).trim() === String(library.id).trim()
  );

  return (
    <div>
      <h3>{library.name}</h3>
      <p>{library.address}</p>

      <h4>Available Equipment</h4>

      {libraryEquipment.length === 0 ? (
        <p>No equipment listed for this library.</p>
      ) : (
        libraryEquipment.map((item) => (
          <div key={item.id}>
            <p>
  {item.name} — Available: {item.available ?? 0}
</p>

<p>
  Status: {Number(item.available ?? 0) > 0 ? 'Available' : 'Unavailable'}
</p>

            {Number(item.available ?? 0) > 0 && (
              <Link to={`/worker/equipment/${item.id}`}>
                Borrow
              </Link>
            )}
          </div>
        ))
      )}
    </div>
  );
}