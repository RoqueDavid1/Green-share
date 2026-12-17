import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase.js';

export default function EquipmentManagement() {
  const [equipment, setEquipment] = useState([]);
  const [libraries, setLibraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadEquipment = async () => {
      try {
        const [equipmentSnapshot, librariesSnapshot] = await Promise.all([
          getDocs(collection(db, 'equipment')),
          getDocs(collection(db, 'libraries'))
        ]);

        const equipmentList = equipmentSnapshot.docs.map((document) => ({
          id: document.id,
          ...document.data()
        }));

        const libraryList = librariesSnapshot.docs.map((document) => ({
          id: document.id,
          ...document.data()
        }));

        setEquipment(equipmentList);
        setLibraries(libraryList);
      } catch (error) {
        console.error('Error loading equipment:', error);
        setError('Unable to load equipment.');
      } finally {
        setLoading(false);
      }
    };

    loadEquipment();
  }, []);

  if (loading) return <p>Loading equipment...</p>;
  if (error) return <p>{error}</p>;

  return (
    <section>
      <h2>Equipment Management</h2>
      <p>View equipment across all GreenShare libraries.</p>

      <h3>Total Equipment: {equipment.length}</h3>

      {equipment.length === 0 ? (
        <p>No equipment found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Equipment Name</th>
              <th>Category</th>
              <th>Library</th>
              <th>Status</th>
              <th>Quantity</th>
            </tr>
          </thead>

          <tbody>
            {equipment.map((item) => {
              const library = libraries.find(
                (library) => library.id === item.libraryId
              );

              return (
                <tr key={item.id}>
                  <td>{item.name || 'Not provided'}</td>
                  <td>{item.category || 'Not provided'}</td>
                  <td>{library?.name || 'Not assigned'}</td>
                  <td>
                    {item.status ||
                      (item.available ? 'Available' : 'Unavailable')}
                  </td>
                  <td>{item.quantity ?? 'Not provided'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}