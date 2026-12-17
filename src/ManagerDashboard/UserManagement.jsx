import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase.js';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'users'));

        const userList = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data()
        }));

        setUsers(userList);
      } catch (error) {
        console.error('Error loading users:', error);
        setError('Unable to load users.');
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  if (loading) {
    return <p>Loading users...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <section>
      <h2>User Management</h2>
      <p>View all GreenShare workers, library administrators and managers.</p>

      <h3>Total Registered Users: {users.length}</h3>

      {users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name || 'Not provided'}</td>
                <td>{user.email || 'Not provided'}</td>
                <td>{user.role || 'Not assigned'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}