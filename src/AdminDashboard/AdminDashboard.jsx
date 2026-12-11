import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import NavigationBar from '../SharedComponents/NavigationBar.jsx';
import Footer from '../SharedComponents/Footer.jsx';
import AdminNavigation from './AdminNavigation.jsx';
import InventoryOverview from './InventoryOverview.jsx';
import EquipmentManagement from './EquipmentManagement.jsx';
import LibraryManagement from './LibraryManagement.jsx';
import AllReservations from './AllReservations.jsx';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase.js';

export default function AdminDashboard() {
  const [equipment, setEquipment] = useState([]);
  const [libraries, setLibraries] = useState([]);
  const [reservations, setReservations] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const equipmentSnapshot = await getDocs(collection(db, 'equipment'));
        const librariesSnapshot = await getDocs(collection(db, 'libraries'));
        const reservationsSnapshot = await getDocs(collection(db, 'reservations'));

        setEquipment(
          equipmentSnapshot.docs.map(document => ({
            ...document.data(),
            id: document.id
          }))
        );

        setLibraries(
          librariesSnapshot.docs.map(document => ({
            ...document.data(),
            id: document.id
          }))
        );

        setReservations(
          reservationsSnapshot.docs.map(document => ({
            ...document.data(),
            id: document.id
          }))
        );

      } catch (error) {
        console.error('Error loading admin data:', error);
      }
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
          <Route
            index
            element={
              <InventoryOverview
                equipment={equipment}
                libraries={libraries}
                reservations={reservations}
              />
            }
          />

          <Route
            path="equipment"
            element={
              <EquipmentManagement
                equipment={equipment}
                setEquipment={setEquipment}
                libraries={libraries}
              />
            }
          />

          <Route
            path="libraries"
            element={
              <LibraryManagement
                libraries={libraries}
                setLibraries={setLibraries}
                equipment={equipment}
              />
            }
          />

          <Route
            path="reservations"
            element={
              <AllReservations
  reservations={reservations}
  equipment={equipment}
  libraries={libraries}
/>
            }
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}