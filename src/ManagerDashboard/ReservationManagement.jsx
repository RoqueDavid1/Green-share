import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase.js';

export default function ReservationManagement() {
  const [reservations, setReservations] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [libraries, setLibraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadReservations = async () => {
      try {
        const [
          reservationsSnapshot,
          equipmentSnapshot,
          librariesSnapshot
        ] = await Promise.all([
          getDocs(collection(db, 'reservations')),
          getDocs(collection(db, 'equipment')),
          getDocs(collection(db, 'libraries'))
        ]);

        setReservations(
          reservationsSnapshot.docs.map((document) => ({
            id: document.id,
            ...document.data()
          }))
        );

        setEquipment(
          equipmentSnapshot.docs.map((document) => ({
            id: document.id,
            ...document.data()
          }))
        );

        setLibraries(
          librariesSnapshot.docs.map((document) => ({
            id: document.id,
            ...document.data()
          }))
        );
      } catch (error) {
        console.error('Error loading reservations:', error);
        setError('Unable to load reservations.');
      } finally {
        setLoading(false);
      }
    };

    loadReservations();
  }, []);

  if (loading) return <p>Loading reservations...</p>;
  if (error) return <p>{error}</p>;

  const totalReservations = reservations.length;

const activeReservations = reservations.filter(
  (reservation) => reservation.status?.toLowerCase() === 'active'
).length;

const cancelledReservations = reservations.filter(
  (reservation) => reservation.status?.toLowerCase() === 'cancelled'
).length;

const pendingReservations = reservations.filter(
  (reservation) => reservation.status?.toLowerCase() === 'pending'
).length;

  return (
    <section>
      <h2>Reservation Management</h2>
      <p>View reservations across all GreenShare libraries.</p>

      <div className="report-cards">
  <div className="report-card">
    <h4>Total Reservations</h4>
    <p>{totalReservations}</p>
  </div>

  <div className="report-card">
    <h4>Active Reservations</h4>
    <p>{activeReservations}</p>
  </div>

  <div className="report-card">
    <h4>Cancelled Reservations</h4>
    <p>{cancelledReservations}</p>
  </div>

  <div className="report-card">
    <h4>Pending Reservations</h4>
    <p>{pendingReservations}</p>
  </div>
</div>

      {reservations.length === 0 ? (
        <p>No reservations found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Worker</th>
              <th>Equipment</th>
              <th>Library</th>
              <th>Date</th>
              <th>Quantity</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {reservations.map((reservation) => {
              const item = equipment.find(
                (item) => item.id === reservation.equipmentId
              );

              const library = libraries.find(
                (library) =>
                  library.id === (reservation.libraryId || item?.libraryId)
              );

              return (
                <tr key={reservation.id}>
                  <td>
                    {reservation.userName ||
                      reservation.workerName ||
                      reservation.userEmail ||
                      'Not provided'}
                  </td>

                  <td>
                    {reservation.equipmentName ||
                      item?.name ||
                      'Not provided'}
                  </td>

                  <td>{library?.name || 'Not assigned'}</td>

                  <td>{reservation.date || 'Not provided'}</td>

                  <td>{reservation.quantity ?? 'Not provided'}</td>

                  <td>{reservation.status || 'Not provided'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}