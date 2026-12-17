import { Link, useParams, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  collection,
  getDocs,
  getDoc,
  doc,
  runTransaction
} from 'firebase/firestore';
import { db } from '../firebase.js';
import { useAuth } from '../Authentication/AuthContext.jsx';

export default function EquipmentDetails() {
  const { id } = useParams();
  const location = useLocation();
const backPath = location.pathname.startsWith('/equipment/')
  ? '/equipment'
  : '/worker';
  const { user } = useAuth();  

  const [item, setItem] = useState(null);
  const [library, setLibrary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reservationDate, setReservationDate] = useState('');
  const [dateAvailability, setDateAvailability] = useState(null);
  const [reservationQuantity, setReservationQuantity] = useState(1);
  const [reservationMessage, setReservationMessage] = useState('');
  const [booking, setBooking] = useState(false);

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

  useEffect(() => {
  const loadDateAvailability = async () => {
    if (!reservationDate || !item) {
      setDateAvailability(null);
      return;
    }

    try {
      const availabilityRef = doc(
        db,
        'availability',
        `${id}_${reservationDate}`
      );

      const snapshot = await getDoc(availabilityRef);

      const reservedQuantity = snapshot.exists()
        ? Number(snapshot.data().reservedQuantity ?? 0)
        : 0;

      const remaining = Math.max(
        0,
        Number(item.quantity ?? 0) - reservedQuantity
      );

      setDateAvailability(remaining);
    } catch (err) {
      console.error('Error loading date availability:', err);
      setDateAvailability(null);
    }
  };

  loadDateAvailability();
}, [id, reservationDate, item]);

  const handleReservation = async () => {
  if (!user || user.role !== 'worker') {
    setReservationMessage('Please log in as a Worker to reserve equipment.');
    return;
  }

  if (!allowedDates.includes(reservationDate)) {
    setReservationMessage('Please select a valid reservation date.');
    return;
  }

  const quantity = Number(reservationQuantity);

  if (!Number.isInteger(quantity) || quantity < 1) {
    setReservationMessage('Please enter a valid quantity.');
    return;
  }

  try {
    setBooking(true);
    setReservationMessage('');

    await runTransaction(db, async (transaction) => {
      const reservationRef = doc(collection(db, 'reservations'));
      const equipmentRef = doc(db, 'equipment', id);
      const equipmentSnapshot = await transaction.get(equipmentRef);

      if (!equipmentSnapshot.exists()) {
        throw new Error('Equipment not found.');
      }

      const equipmentData = equipmentSnapshot.data();

      const availabilityRef = doc(
  db,
  'availability',
  `${id}_${reservationDate}`
);

const availabilitySnapshot = await transaction.get(availabilityRef);

const alreadyReserved = availabilitySnapshot.exists()
  ? Number(availabilitySnapshot.data().reservedQuantity ?? 0)
  : 0;

const totalStock = Number(equipmentData.quantity ?? 0);
const remaining = totalStock - alreadyReserved;

      if (quantity > remaining) {
        throw new Error(`Only ${remaining} items are available for this date.`);
      }
transaction.set(availabilityRef, {
  equipmentId: id,
  date: reservationDate,
  reservedQuantity: alreadyReserved + quantity,
  lastReservationId: reservationRef.id
}); 

        transaction.set(reservationRef, {
        userId: user.uid,
        userEmail: user.email,
        userName: user.displayName ?? '',
        equipmentId: id,
        equipmentName: equipmentData.name,
        libraryId: equipmentData.libraryId,
        date: reservationDate,
        quantity,
        status: 'Active',
        createdAt: new Date()
      });
    });

    setReservationMessage('Reservation successful!');
    setReservationQuantity(1);
  } catch (err) {
    console.error('Reservation error:', err);
    setReservationMessage(err.message || 'Could not complete reservation.');
  } finally {
    setBooking(false);
  }
};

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
        <Link to={backPath}>Back to search</Link>
      </section>
    );
  }

  const inStock = Number(item.available ?? 0) > 0;

  const allowedDates = [
  '2027-02-01',
  '2027-02-02',
  '2027-02-03'
];

  return (
    <section>
      <Link to={backPath}>&larr; Back to search</Link>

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
  Availability: {
    reservationDate
      ? dateAvailability === null
        ? 'Checking...'
        : `${dateAvailability} of ${item.quantity} available for ${new Date(`${reservationDate}T12:00:00`).toLocaleDateString('en-GB')}`
      : `${item.available ?? 0} of ${item.quantity ?? 0} overall`
  }
</li>
      </ul>

      {inStock && user?.role === 'worker' ? (
  <div>
    <h2>Make a Reservation</h2>

    <label htmlFor="reservationDate">Select reservation date:</label>
    <select
      id="reservationDate"
      value={reservationDate}
      onChange={(e) => setReservationDate(e.target.value)}
    >
      <option value="">Choose a date</option>
      {allowedDates.map((date) => (
        <option key={date} value={date}>
          {new Date(`${date}T12:00:00`).toLocaleDateString('en-GB')}
        </option>
      ))}
    </select>

    <br /><br />

    <label htmlFor="reservationQuantity">Quantity:</label>
    <input
      id="reservationQuantity"
      type="number"
      min="1"
      max={Number(item.quantity ?? 0)}
      value={reservationQuantity}
      onChange={(e) => setReservationQuantity(e.target.value)}
    />

    <br /><br />

    <button onClick={handleReservation} disabled={booking}>
      {booking ? 'Booking...' : 'Confirm Reservation'}
    </button>

    {reservationMessage && (
      <p role="status">{reservationMessage}</p>
    )}
  </div>
) : (
  <p>{inStock ? 'Please log in as a Worker to reserve.' : 'Unavailable'}</p>
)}
    </section>
  );
}