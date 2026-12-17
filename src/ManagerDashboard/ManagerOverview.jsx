import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase.js';

export default function ManagerOverview() {
  const [stats, setStats] = useState({
  users: 0,
  workers: 0,
  admins: 0,
  managers: 0,
  libraries: 0,
  equipment: 0,
  reservations: 0
});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStatistics = async () => {
      try {
        const [users, libraries, equipment, reservations] =
          await Promise.all([
            getDocs(collection(db, 'users')),
            getDocs(collection(db, 'libraries')),
            getDocs(collection(db, 'equipment')),
            getDocs(collection(db, 'reservations'))
          ]);

        const userDocuments = users.docs.map(document => document.data());

setStats({
  users: users.size,
  workers: userDocuments.filter(user => user.role === 'worker').length,
  admins: userDocuments.filter(user => user.role === 'admin').length,
  managers: userDocuments.filter(user => user.role === 'manager').length,
  libraries: libraries.size,
  equipment: equipment.size,
  reservations: reservations.size
});
      } catch (err) {
        console.error('Error loading Manager statistics:', err);
        setError('Unable to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };

    loadStatistics();
  }, []);

  if (loading) {
    return <p>Loading Manager Overview...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <section className="manager-overview">
      <h2>Platform Overview</h2>
      <p>Welcome to the GreenShare organisation overview.</p>

      <div className="manager-stats">
        <div className="manager-stat-card">
          <h3>Total Users</h3>
          <p>{stats.users}</p>
        </div>

        <div className="manager-stat-card">
          <h3>Total Libraries</h3>
          <p>{stats.libraries}</p>
        </div>
<div className="manager-stat-card">
  <h3>Workers</h3>
  <p>{stats.workers}</p>
</div>

<div className="manager-stat-card">
  <h3>Library Admins</h3>
  <p>{stats.admins}</p>
</div>

<div className="manager-stat-card">
  <h3>Managers</h3>
  <p>{stats.managers}</p>
</div>




        <div className="manager-stat-card">
          <h3>Total Equipment</h3>
          <p>{stats.equipment}</p>
        </div>

        <div className="manager-stat-card">
          <h3>Total Reservations</h3>
          <p>{stats.reservations}</p>
        </div>
      </div>
    </section>
  );
}