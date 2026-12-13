import { useEffect, useState } from 'react';
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  runTransaction
} from 'firebase/firestore';

import { db } from '../firebase.js';
import { useAuth } from '../Authentication/AuthContext.jsx';

export default function MyReservations() {
  const { user } = useAuth();

  const [reservations, setReservations] = useState([]);
  const [libraries, setLibraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  const [editingReservation, setEditingReservation] = useState(null);
  const [editDate, setEditDate] = useState('');
  const [editQuantity, setEditQuantity] = useState(1);

  useEffect(() => {
    const loadReservations = async () => {
      try {
        const reservationsQuery = query(
          collection(db, 'reservations'),
          where('userId', '==', user.uid)
        );

        const [reservationSnapshot, librarySnapshot] =
          await Promise.all([
            getDocs(reservationsQuery),
            getDocs(collection(db, 'libraries'))
          ]);

        setReservations(
          reservationSnapshot.docs.map(document => ({
            id: document.id,
            ...document.data()
          }))
        );

        setLibraries(
          librarySnapshot.docs.map(document => ({
            id: document.id,
            ...document.data()
          }))
        );
      } catch (err) {
        console.error('Error loading reservations:', err);
        setError('Could not load your reservations.');
      } finally {
        setLoading(false);
      }
    };

    if (user?.uid) {
      loadReservations();
    }
  }, [user]);

  // Open the editing form
  const handleEdit = (reservation) => {
    setEditingReservation(reservation);
    setEditDate(reservation.date);
    setEditQuantity(reservation.quantity);
    setMessage('');
  };

  // Save edited reservation
  const handleSaveChanges = async () => {
    if (!editingReservation) return;

    const quantity = Number(editQuantity);

    const allowedDates = [
      '2027-02-01',
      '2027-02-02',
      '2027-02-03'
    ];

    if (!allowedDates.includes(editDate)) {
      setMessage('Please select a valid reservation date.');
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      setMessage('Quantity must be at least 1.');
      return;
    }

    try {
      setMessage('');

      await runTransaction(db, async (transaction) => {
        const reservationRef = doc(
          db,
          'reservations',
          editingReservation.id
        );

        const reservationSnapshot =
          await transaction.get(reservationRef);

        if (!reservationSnapshot.exists()) {
          throw new Error('Reservation not found.');
        }

        const reservationData = reservationSnapshot.data();

        if (
          reservationData.userId !== user.uid ||
          reservationData.status !== 'Active'
        ) {
          throw new Error('This reservation cannot be edited.');
        }

        const equipmentRef = doc(
          db,
          'equipment',
          reservationData.equipmentId
        );

        const equipmentSnapshot =
          await transaction.get(equipmentRef);

        if (!equipmentSnapshot.exists()) {
          throw new Error('Equipment not found.');
        }

        const oldAvailabilityRef = doc(
          db,
          'availability',
          `${reservationData.equipmentId}_${reservationData.date}`
        );

        const newAvailabilityRef = doc(
          db,
          'availability',
          `${reservationData.equipmentId}_${editDate}`
        );

        const oldAvailabilitySnapshot =
          await transaction.get(oldAvailabilityRef);

        const newAvailabilitySnapshot =
          editDate === reservationData.date
            ? oldAvailabilitySnapshot
            : await transaction.get(newAvailabilityRef);

        const oldReserved = Number(
          oldAvailabilitySnapshot.data()?.reservedQuantity ?? 0
        );

        const oldQuantity = Number(reservationData.quantity);

        if (oldReserved < oldQuantity) {
          throw new Error('Existing availability data is inconsistent.');
        }

        const totalStock = Number(
          equipmentSnapshot.data().quantity ?? 0
        );

        const newReserved = Number(
          newAvailabilitySnapshot.data()?.reservedQuantity ?? 0
        );

        const availableForNewDate =
          totalStock -
          (editDate === reservationData.date
            ? oldReserved - oldQuantity
            : newReserved);

        if (quantity > availableForNewDate) {
          throw new Error(
            `Only ${availableForNewDate} items are available for this date.`
          );
        }

        if (editDate === reservationData.date) {
          transaction.update(oldAvailabilityRef, {
            reservedQuantity: oldReserved - oldQuantity + quantity,
            lastReservationId: reservationRef.id
          });
        } else {
          transaction.update(oldAvailabilityRef, {
            reservedQuantity: oldReserved - oldQuantity,
            lastReservationId: reservationRef.id
          });

          transaction.set(newAvailabilityRef, {
            equipmentId: reservationData.equipmentId,
            date: editDate,
            reservedQuantity: newReserved + quantity,
            lastReservationId: reservationRef.id
          });
        }

        transaction.update(reservationRef, {
          date: editDate,
          quantity
        });
      });

      setReservations(previous =>
        previous.map(item =>
          item.id === editingReservation.id
            ? { ...item, date: editDate, quantity }
            : item
        )
      );

      setEditingReservation(null);
      setMessage('Reservation updated successfully!');

    } catch (err) {
      console.error('Edit reservation error:', err);
      setMessage(err.message || 'Could not update reservation.');
    }
  };

  // Cancel reservation
  const handleCancel = async (reservation) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this reservation?'
    );

    if (!confirmed) return;

    try {
      setCancellingId(reservation.id);
      setMessage('');

      await runTransaction(db, async (transaction) => {
        const reservationRef = doc(
          db,
          'reservations',
          reservation.id
        );

        const reservationSnapshot =
          await transaction.get(reservationRef);

        if (!reservationSnapshot.exists()) {
          throw new Error('Reservation not found.');
        }

        const reservationData = reservationSnapshot.data();

        if (reservationData.userId !== user.uid) {
          throw new Error('You cannot cancel this reservation.');
        }

        if (reservationData.status !== 'Active') {
          throw new Error('This reservation is already cancelled.');
        }

        const availabilityRef = doc(
          db,
          'availability',
          `${reservationData.equipmentId}_${reservationData.date}`
        );

        const availabilitySnapshot =
          await transaction.get(availabilityRef);

        if (!availabilitySnapshot.exists()) {
          throw new Error('Availability record not found.');
        }

        const currentReserved = Number(
          availabilitySnapshot.data().reservedQuantity ?? 0
        );

        const quantity = Number(reservationData.quantity);

        if (currentReserved < quantity) {
          throw new Error('Availability data is inconsistent.');
        }

        transaction.update(availabilityRef, {
          reservedQuantity: currentReserved - quantity,
          lastReservationId: reservationRef.id
        });

        transaction.update(reservationRef, {
          status: 'Cancelled'
        });
      });

      setReservations(previous =>
        previous.map(item =>
          item.id === reservation.id
            ? { ...item, status: 'Cancelled' }
            : item
        )
      );

      setMessage('Reservation cancelled successfully.');

    } catch (err) {
      console.error('Cancellation error:', err);
      setMessage(err.message || 'Could not cancel reservation.');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <p>Loading your reservations...</p>;
  if (error) return <p>{error}</p>;

  return (
    <section>
      <h2>My Reservations</h2>

      {message && <p role="status">{message}</p>}

      {reservations.length === 0 ? (
        <p>You have no reservations yet.</p>
      ) : (
        reservations.map(reservation => {
          const library = libraries.find(
            item =>
              String(item.id).trim() ===
              String(reservation.libraryId ?? '').trim()
          );

          return (
            <article
              key={reservation.id}
              style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '1rem',
                marginBottom: '1rem'
              }}
            >
              <h3>{reservation.equipmentName}</h3>

              <p>Date: {reservation.date}</p>
              <p>Quantity: {reservation.quantity}</p>
              <p>Status: {reservation.status}</p>

              <p>
                Library: {library ? library.name : 'Library not found'}
              </p>

              <p>
                Address: {library ? library.address : 'Address unavailable'}
              </p>

              {editingReservation?.id === reservation.id && (
                <div style={{ marginTop: '1rem' }}>
                  <h4>Edit Reservation</h4>

                  <label>
                    Reservation Date:
                    <select
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                    >
                      <option value="2027-02-01">1 February 2027</option>
                      <option value="2027-02-02">2 February 2027</option>
                      <option value="2027-02-03">3 February 2027</option>
                    </select>
                  </label>

                  <br /><br />

                  <label>
                    Quantity:
                    <input
                      type="number"
                      min="1"
                      value={editQuantity}
                      onChange={(e) => setEditQuantity(e.target.value)}
                    />
                  </label>

                  <br /><br />

                  <button
                    type="button"
                    onClick={handleSaveChanges}
                  >
                    Save Changes
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingReservation(null)}
                  >
                    Cancel Editing
                  </button>
                </div>
              )}

              {reservation.status === 'Active' && (
                <div>
                  <button
                    onClick={() => handleEdit(reservation)}
                  >
                    Edit Reservation
                  </button>

                  <button
                    onClick={() => handleCancel(reservation)}
                    disabled={cancellingId === reservation.id}
                  >
                    {cancellingId === reservation.id
                      ? 'Cancelling...'
                      : 'Cancel Reservation'}
                  </button>
                </div>
              )}
            </article>
          );
        })
      )}
    </section>
  );
}