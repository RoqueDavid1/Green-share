import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase.js';

export default function LibraryManagement() {
  const [libraries, setLibraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadLibraries = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'libraries'));

        const libraryList = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data()
        }));

        setLibraries(libraryList);
      } catch (error) {
        console.error('Error loading libraries:', error);
        setError('Unable to load libraries.');
      } finally {
        setLoading(false);
      }
    };

    loadLibraries();
  }, []);

  if (loading) return <p>Loading libraries...</p>;
  if (error) return <p>{error}</p>;

  return (
    <section>
      <h2>Library Management</h2>
      <p>View and manage all GreenShare libraries across the organisation.</p>

      <h3>Total Libraries: {libraries.length}</h3>

      {libraries.length === 0 ? (
        <p>No libraries found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Library Name</th>
              <th>Address</th>
            </tr>
          </thead>

          <tbody>
            {libraries.map((library) => (
              <tr key={library.id}>
                <td>{library.name || 'Not provided'}</td>
                <td>{library.address || 'Not provided'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}