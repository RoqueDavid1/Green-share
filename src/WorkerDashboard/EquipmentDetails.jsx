import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase.js';

export default function EquipmentDetails() {
  const { id } = useParams();

  const [item, setItem] = useState(null);
  const [library, setLibrary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadEquipment = async () => {
      try {
        setLoading(true);
        setError('');

        const [equipmentSnapshot, librariesSnapshot] = await Promise.all([
          getDocs(collection(db, 'equipment')),
          getDocs(collection(db, 'libraries'))
        ]);

        const equipmentData = equipmentSnapshot.docs.map((doc) => ({
          ...doc.data(),
          id: doc.id
        }));

        const librariesData = librariesSnapshot.docs.map((doc) => ({
          ...doc.data(),
          id: doc.id
        }));

        const selectedItem = equipmentData.find(
          (e) => e.id === id
        );

        setItem(selectedItem ?? null);

        if (selectedItem) {
          const selectedLibrary = librariesData.find(
            (l) => String(l.id).trim() === String(selectedItem.libraryId ?? '').trim()
          );

          setLibrary(selectedLibrary ?? null);
        }
      } catch (err) {
        console.error('Error loading equipment:', err);
        setError('Could not load equipment details.');
      } finally {
        setLoading(false);
      }
    };

    loadEquipment();
  }, [id]);

  if (loading) {
    return <p>Loading equipment details...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (!item) {
    return (
      <section>
        <p>Equipment not found.</p>
        <Link to="/worker">Back to search</Link>
      </section>
    );
  }

  const inStock = Number(item.available ?? 0) > 0;

  return (
    <section>
      <Link to="/worker">&larr; Back to search</Link>

      <h1>{item.name}</h1>
      <p>{item.description}</p>

      <ul>
        <li>Category: {item.category}</li>
        <li>Condition: {item.condition}</li>
        <li>
          Library: {library?.name ?? 'Unknown'}
          ({library?.address ?? 'Address unavailable'})
        </li>
        <li>
          Availability: {Number(item.available ?? 0)} of {Number(item.quantity ?? 0)}
        </li>
      </ul>

      <button disabled={!inStock}>
        {inStock ? 'Reserve (coming next)' : 'Unavailable'}
      </button>
    </section>
  );
}