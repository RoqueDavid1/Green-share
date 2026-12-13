import { useState } from 'react';
import { doc, runTransaction } from 'firebase/firestore';
import { db } from '../firebase.js';

export default function AllReservations({ reservations, equipment, libraries }) {
  const [filter, setFilter] = useState('all');
  const [editingReservation, setEditingReservation] = useState(null);
  const [editDate, setEditDate] = useState('');
  const [editQuantity, setEditQuantity] = useState(1);
  const [message, setMessage] = useState('');

  const handleEdit = (reservation) => {
    setEditingReservation(reservation);
    setEditDate(reservation.date);
    setEditQuantity(reservation.quantity);
    setMessage('');
  };

  // Update an existing reservation
  const handleSaveChanges = async () => {
    try {
      const quantity = Number(editQuantity);

      if (!editingReservation) return;

      if (!['2027-02-01', '2027-02-02', '2027-02-03'].includes(editDate)) {
        setMessage('Please select a valid reservation date.');
        return;
      }

      if (!Number.isInteger(quantity) || quantity < 1) {
        setMessage('Quantity must be a whole number greater than zero.');
        return;
      }

      const reservation = editingReservation;

      if (reservation.status !== 'Active') {
        setMessage('Only active reservations can be edited.');
        return;
      }

      const equipmentRef = doc(db, 'equipment', reservation.equipmentId);
      const reservationRef = doc(db, 'reservations', reservation.id);

      const oldAvailabilityRef = doc(
        db,
        'availability',
        `${reservation.equipmentId}_${reservation.date}`
      );

      const newAvailabilityRef = doc(
        db,
        'availability',
        `${reservation.equipmentId}_${editDate}`
      );

      await runTransaction(db, async (transaction) => {
        const equipmentSnapshot = await transaction.get(equipmentRef);
        const oldAvailabilitySnapshot = await transaction.get(oldAvailabilityRef);

        const sameDate = reservation.date === editDate;

        const newAvailabilitySnapshot = sameDate
          ? oldAvailabilitySnapshot
          : await transaction.get(newAvailabilityRef);

        if (!equipmentSnapshot.exists()) {
          throw new Error('Equipment not found.');
        }

        const totalQuantity = Number(equipmentSnapshot.data().quantity ?? 0);
        const oldReserved = Number(
          oldAvailabilitySnapshot.data()?.reservedQuantity ?? 0
        );
        const newReserved = Number(
          newAvailabilitySnapshot.data()?.reservedQuantity ?? 0
        );

        if (oldReserved < Number(reservation.quantity)) {
          throw new Error('Existing availability information is inconsistent.');
        }

        if (sameDate) {
          const updatedReserved =
            oldReserved - Number(reservation.quantity) + quantity;

          if (updatedReserved > totalQuantity) {
            throw new Error('Not enough equipment available.');
          }

          transaction.set(oldAvailabilityRef, {
            equipmentId: reservation.equipmentId,
            date: editDate,
            reservedQuantity: updatedReserved,
            lastReservationId: reservationRef.id
          }, { merge: true });

        } else {
          if (newReserved + quantity > totalQuantity) {
            throw new Error('Not enough equipment available on the new date.');
          }

          transaction.set(oldAvailabilityRef, {
            equipmentId: reservation.equipmentId,
            date: reservation.date,
            reservedQuantity: oldReserved - Number(reservation.quantity),
            lastReservationId: reservationRef.id
          }, { merge: true });

          transaction.set(newAvailabilityRef, {
            equipmentId: reservation.equipmentId,
            date: editDate,
            reservedQuantity: newReserved + quantity,
            lastReservationId: reservationRef.id
          }, { merge: true });
        }

        transaction.update(reservationRef, {
          date: editDate,
          quantity: quantity
        });
      });

      setMessage('Reservation updated successfully!');
      setEditingReservation(null);

    } catch (error) {
      console.error('Error updating reservation:', error);
      setMessage(error.message || 'Could not update reservation.');
    }
  };

  // Delete a reservation and restore availability if active
  const handleDelete = async (reservation) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this reservation?'
    );

    if (!confirmed) return;

    try {
      const reservationRef = doc(db, 'reservations', reservation.id);

      await runTransaction(db, async (transaction) => {
        const reservationSnapshot = await transaction.get(reservationRef);

        if (!reservationSnapshot.exists()) {
          throw new Error('Reservation not found.');
        }

        const currentReservation = reservationSnapshot.data();

        if (currentReservation.status === 'Active') {
          const availabilityRef = doc(
            db,
            'availability',
            `${currentReservation.equipmentId}_${currentReservation.date}`
          );

          const availabilitySnapshot = await transaction.get(availabilityRef);

          const reservedQuantity = Number(
            availabilitySnapshot.data()?.reservedQuantity ?? 0
          );

          if (reservedQuantity < Number(currentReservation.quantity)) {
            throw new Error('Availability information is inconsistent.');
          }

          transaction.update(availabilityRef, {
            reservedQuantity:
              reservedQuantity - Number(currentReservation.quantity),
              lastReservationId: reservationRef.id
          });
        }

        transaction.delete(reservationRef);
      });

      setMessage('Reservation deleted successfully!');
      setEditingReservation(null);

    } catch (error) {
      console.error('Error deleting reservation:', error);
      setMessage(error.message || 'Could not delete reservation.');
    }
  };

  const shown = filter === 'all'
    ? reservations
    : reservations.filter(
        reservation => reservation.status?.toLowerCase() === filter
      );

  const getEquipmentName = (reservation) => {
    const item = equipment.find(
      e => String(e.id) === String(reservation.equipmentId)
    );

    return item?.name ?? reservation.equipmentName ?? 'Unknown';
  };

  const getLibraryName = (reservation) => {
    const library = libraries.find(
      item =>
        String(item.id).trim() ===
        String(reservation.libraryId ?? '').trim()
    );

    return library?.name ?? 'Unknown library';
  };

  return (
    <section>
      <h2>All Reservations</h2>

      {message && <p>{message}</p>}

      {editingReservation && (
        <div>
          <h3>Edit Reservation</h3>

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

          <br />

          <label>
            Quantity:
            <input
              type="number"
              min="1"
              value={editQuantity}
              onChange={(e) => setEditQuantity(e.target.value)}
            />
          </label>

          <br />

          <button onClick={handleSaveChanges}>
            Save Changes
          </button>

          <button onClick={() => setEditingReservation(null)}>
            Cancel Editing
          </button>
        </div>
      )}

      <label>
        Filter by status:{' '}
        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option value="all">All Reservations</option>
          <option value="active">Active</option>
          <option value="cancelled">Cancelled</option>
          <option value="pending">Pending</option>
          <option value="returned">Returned</option>
        </select>
      </label>

      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            marginTop: '1rem',
            borderCollapse: 'collapse',
            textAlign: 'left'
          }}
        >
          <thead>
            <tr>
              <th>Equipment</th>
              <th>Worker</th>
              <th>Email</th>
              <th>Library</th>
              <th>Date</th>
              <th>Quantity</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {shown.length === 0 ? (
              <tr>
                <td colSpan="8">No reservations found.</td>
              </tr>
            ) : (
              shown.map(reservation => (
                <tr key={reservation.id}>
                  <td>{getEquipmentName(reservation)}</td>
                  <td>{reservation.userName ?? reservation.workerName ?? '-'}</td>
                  <td>{reservation.userEmail ?? '-'}</td>
                  <td>{getLibraryName(reservation)}</td>
                  <td>{reservation.date ?? '-'}</td>
                  <td>{reservation.quantity ?? 0}</td>
                  <td>{reservation.status}</td>
                  <td>
                    {reservation.status === 'Active' && (
                      <>
                        <button onClick={() => handleEdit(reservation)}>
                          Edit
                        </button>

                        <button onClick={() => handleDelete(reservation)}>
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
