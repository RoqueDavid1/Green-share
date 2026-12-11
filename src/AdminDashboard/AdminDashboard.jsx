import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import NavigationBar from '../SharedComponents/NavigationBar.jsx';
import Footer from '../SharedComponents/Footer.jsx';
import AdminNavigation from './AdminNavigation.jsx';
import InventoryOverview from './InventoryOverview.jsx';
import EquipmentManagement from './EquipmentManagement.jsx';
import LibraryManagement from './LibraryManagement.jsx';
import AllReservations from './AllReservations.jsx';
import * as mock from '../data/mockData.js';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase.js';

export default function AdminDashboard() {
  const [equipment, setEquipment] = useState([]);
  const [libraries, setLibraries] = useState([]);
  const [reservations, setReservations] = useState(mock.reservations ?? []);

  useEffect(() => {
  const loadData = async () => {
    const equipmentSnapshot = await getDocs(collection(db, 'equipment'));
    const librariesSnapshot = await getDocs(collection(db, 'libraries'));
    console.table(
  equipmentSnapshot.docs.map(doc => ({
    id: doc.id,
    name: doc.data().name,
    libraryId: doc.data().libraryId
  }))
);

console.table(
  librariesSnapshot.docs.map(doc => ({
    id: doc.id,
    name: doc.data().name
  }))
);
    setEquipment(equipmentSnapshot.docs.map(doc => ({
  ...doc.data(),
  id: doc.id
})));

    setLibraries(librariesSnapshot.docs.map(doc => ({
      ...doc.data(),
      id: doc.id
    })));
  };

  loadData();
}, []);

  return (
    <div>
      <NavigationBar />
      <main style={{ padding: '1rem 2rem', minHeight: '70vh' }}>
        <h1>Admin Dashboard</h1>
        <AdminNavigation />
        <Routes>
          <Route index element={
            <InventoryOverview equipment={equipment} libraries={libraries} reservations={reservations} />
          } />
          <Route path="equipment" element={
            <EquipmentManagement equipment={equipment} setEquipment={setEquipment} libraries={libraries} />
          } />
          <Route path="libraries" element={
            <LibraryManagement
            libraries={libraries} setLibraries={setLibraries} equipment={equipment}/>
          } />
          <Route path="reservations" element={
            <AllReservations reservations={reservations} setReservations={setReservations}
              equipment={equipment} />
          } />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}