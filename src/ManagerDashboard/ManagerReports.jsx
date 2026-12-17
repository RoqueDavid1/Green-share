import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase.js';

export default function ManagerReports() {
  const [report, setReport] = useState({
    users: 0,
    workers: 0,
    admins: 0,
    managers: 0,
    libraries: 0,
    equipment: 0,
    available: 0,
    reserved: 0,
    maintenance: 0,
    reservations: 0,
    active: 0,
    cancelled: 0,
    pending: 0,
    returned: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [libraries, setLibraries] = useState([]);

  useEffect(() => {
    const loadReports = async () => {
      try {
        const [usersSnap, librariesSnap, equipmentSnap, reservationsSnap] =
          await Promise.all([
            getDocs(collection(db, 'users')),
            getDocs(collection(db, 'libraries')),
            getDocs(collection(db, 'equipment')),
            getDocs(collection(db, 'reservations'))
          ]);

        const users = usersSnap.docs.map(doc => doc.data());
        const equipment = equipmentSnap.docs.map(doc => doc.data());
        const reservations = reservationsSnap.docs.map(doc => doc.data());

        setLibraries(
  librariesSnap.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }))
);

        setReport({
          users: usersSnap.size,
          workers: users.filter(user => user.role === 'worker').length,
          admins: users.filter(user => user.role === 'admin').length,
          managers: users.filter(user => user.role === 'manager').length,

          libraries: librariesSnap.size,
          equipment: equipmentSnap.size,

          available: equipment.filter(item =>
            item.status === 'Available' || (!item.status && item.available)
          ).length,

          reserved: equipment.filter(item =>
            item.status === 'Reserved'
          ).length,

          maintenance: equipment.filter(item =>
            item.status === 'Maintenance'
          ).length,

          reservations: reservationsSnap.size,

          active: reservations.filter(item => item.status === 'Active').length,
          cancelled: reservations.filter(item => item.status === 'Cancelled').length,
          pending: reservations.filter(item => item.status === 'Pending').length,
          returned: reservations.filter(item => item.status === 'Returned').length
        });
      } catch (error) {
        console.error('Error loading reports:', error);
        setError('Unable to load reports and statistics.');
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  if (loading) return <p>Loading reports...</p>;
  if (error) return <p>{error}</p>;

  return (
    <section>
      <h2>Reports and Statistics</h2>
      <p>Organisation-wide performance and activity across GreenShare.</p>

      <h3>Platform Summary</h3>

<div className="report-cards">
  <div className="report-card">
    <h4>Total Users</h4>
    <p>{report.users}</p>
  </div>

  <div className="report-card">
    <h4>Total Libraries</h4>
    <p>{report.libraries}</p>
  </div>

  <div className="report-card">
    <h4>Total Equipment</h4>
    <p>{report.equipment}</p>
  </div>

  <div className="report-card">
    <h4>Total Reservations</h4>
    <p>{report.reservations}</p>
  </div>
</div>

<h3>Library Overview</h3>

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

      <h3>User Distribution</h3>

<div className="report-cards">
  <div className="report-card">
    <h4>Workers</h4>
    <p>{report.workers}</p>
  </div>

  <div className="report-card">
    <h4>Library Admins</h4>
    <p>{report.admins}</p>
  </div>

  <div className="report-card">
    <h4>Managers</h4>
    <p>{report.managers}</p>
  </div>
</div>

     <h3>Equipment Status</h3>

<div className="report-cards">
  <div className="report-card">
    <h4>Available</h4>
    <p>{report.available}</p>
  </div>

  <div className="report-card">
    <h4>Reserved</h4>
    <p>{report.reserved}</p>
  </div>

  <div className="report-card">
    <h4>Maintenance</h4>
    <p>{report.maintenance}</p>
  </div>
</div>

      <h3>Reservation Status</h3>

<div className="report-cards">
  <div className="report-card">
    <h4>Active</h4>
    <p>{report.active}</p>
  </div>

  <div className="report-card">
    <h4>Cancelled</h4>
    <p>{report.cancelled}</p>
  </div>

  <div className="report-card">
    <h4>Pending</h4>
    <p>{report.pending}</p>
  </div>

  <div className="report-card">
    <h4>Returned</h4>
    <p>{report.returned}</p>
  </div>
 </div>
    </section>
  );
}
