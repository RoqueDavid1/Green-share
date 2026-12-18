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
      {item.name === 'Lawn Mower' && (
  <div className="equipment-gallery">

    <div className="equipment-image-card">
      <img
        src="/images/lawn-mower/01-manual-reel-mower.jpg"
        alt="Manual reel lawn mower"
      />
      <h3>Manual Reel Mower</h3>
      <p>A push-powered mower that uses rotating blades to cut grass. It requires no electricity or fuel and is suitable for smaller lawns.</p>
    </div>

    <div className="equipment-image-card">
      <img
        src="/images/lawn-mower/02-corded-electric-mower.jpg"
        alt="Corded electric lawn mower"
      />
      <h3>Corded Electric Mower</h3>
      <p>An electrically powered mower connected to a mains socket. It offers consistent cutting power and is ideal for gardens with nearby outdoor power access.</p>
    </div>

    <div className="equipment-image-card">
      <img
        src="/images/lawn-mower/03-cordless-battery-mower.jpg"
        alt="Cordless battery lawn mower"
      />
      <h3>Cordless Battery Mower</h3>
      <p>A rechargeable battery-powered mower that offers freedom of movement without a trailing cable. Suitable for small and medium-sized gardens.</p>
    </div>

    <div className="equipment-image-card">
      <img
        src="/images/lawn-mower/04-petrol-lawn-mower.jpg"
        alt="Petrol lawn mower"
      />
      <h3>Petrol Lawn Mower</h3>
      <p>A fuel-powered mower that provides strong cutting performance and is suitable for larger gardens and areas without convenient electrical access.</p>
    </div>

  </div>
)}

{item.name === 'Hedge Trimmer' && (
  <div className="equipment-gallery">

    <div className="equipment-image-card">
      <img
        src="/images/hedge-trimmer/01-petrol-hedge-trimmer.jpg"
        alt="Petrol hedge trimmer"
      />
      <h3>Petrol Hedge Trimmer</h3>
      <p>A powerful fuel-powered hedge trimmer, suitable for larger gardens and tougher hedges.</p>
    </div>

    <div className="equipment-image-card">
      <img
        src="/images/hedge-trimmer/02-electric-hedge-trimmer.jpg"
        alt="Electric hedge trimmer"
      />
      <h3>Electric Hedge Trimmer</h3>
      <p>A lightweight electric hedge trimmer, ideal for smaller gardens and regular trimming.</p>
    </div>

    <div className="equipment-image-card">
      <img
        src="/images/hedge-trimmer/03-cordless-hedge-trimmer.jpg"
        alt="Cordless hedge trimmer"
      />
      <h3>Cordless Hedge Trimmer</h3>
      <p>A rechargeable battery-powered trimmer offering freedom of movement without a trailing cable.</p>
    </div>

    <div className="equipment-image-card">
      <img
        src="/images/hedge-trimmer/04-telescopic-hedge-trimmer.jpg"
        alt="Telescopic hedge trimmer"
      />
      <h3>Telescopic Hedge Trimmer</h3>
      <p>An extendable hedge trimmer designed to reach taller hedges without needing a ladder.</p>
    </div>

  </div>
)}

{item.name === 'Pressure Washer' && (
  <div className="equipment-gallery">

    <div className="equipment-image-card">
      <img
        src="/images/pressure-washer/01-petrol-pressure-washer.jpg"
        alt="Petrol pressure washer"
      />
      <h3>Petrol Pressure Washer</h3>
      <p>A powerful fuel-powered pressure washer designed for demanding outdoor cleaning tasks, including patios, driveways and larger surfaces.</p>
    </div>

    <div className="equipment-image-card">
      <img
        src="/images/pressure-washer/02-electric-pressure-washer.jpg"
        alt="Electric pressure washer"
      />
      <h3>Electric Pressure Washer</h3>
      <p>An electrically powered pressure washer suitable for regular household cleaning, garden furniture, paths and smaller outdoor areas.</p>
    </div>

    <div className="equipment-image-card">
      <img
        src="/images/pressure-washer/03-cordless-pressure-washer.jpg"
        alt="Cordless pressure washer"
      />
      <h3>Cordless Pressure Washer</h3>
      <p>A portable battery-powered pressure washer offering greater flexibility for cleaning areas without a nearby mains power connection.</p>
    </div>

    <div className="equipment-image-card">
      <img
        src="/images/pressure-washer/04-compact-pressure-washer.jpg"
        alt="Compact pressure washer"
      />
      <h3>Compact Pressure Washer</h3>
      <p>A lightweight, space-saving pressure washer designed for convenient storage and lighter cleaning jobs around the home and garden.</p>
    </div>

  </div>
)}

{item.name === 'Cordless Drill' && (
  <div className="equipment-gallery">

    <div className="equipment-image-card">
      <img
        src="/images/cordless-drill/01-dewalt-cordless-drill.jpg"
        alt="DeWalt cordless drill"
      />
      <h3>DeWalt Cordless Drill</h3>
      <p>A powerful, versatile cordless drill designed for drilling holes and driving screws into wood, metal and other materials. Suitable for general DIY and home improvement projects.</p>
    </div>

    <div className="equipment-image-card">
      <img
        src="/images/cordless-drill/02-makita-cordless-drill.jpg"
        alt="Makita cordless drill"
      />
      <h3>Makita Cordless Drill</h3>
      <p>A reliable, battery-powered drill offering a good balance of power, precision and comfort. Ideal for furniture assembly, household repairs and regular DIY tasks.</p>
    </div>

    <div className="equipment-image-card">
      <img
        src="/images/cordless-drill/03-milwaukee-cordless-drill.jpg"
        alt="Milwaukee cordless drill"
      />
      <h3>Milwaukee Cordless Drill</h3>
      <p>A heavy-duty cordless drill designed for demanding drilling and fastening tasks. Its robust construction makes it suitable for more intensive DIY and professional applications.</p>
    </div>

    <div className="equipment-image-card">
      <img
        src="/images/cordless-drill/04-ryobi-cordless-drill.jpg"
        alt="Ryobi cordless drill"
      />
      <h3>Ryobi Cordless Drill</h3>
      <p>A lightweight and user-friendly cordless drill suitable for everyday household projects, assembling furniture and carrying out basic repairs.</p>
    </div>

  </div>
)}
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