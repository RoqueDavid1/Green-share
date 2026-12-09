import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import NavigationBar from '../SharedComponents/NavigationBar.jsx';
import Footer from '../SharedComponents/Footer.jsx';
import AdminNavigation from './AdminNavigation.jsx';
import InventoryOverview from './InventoryOverview.jsx';
import EquipmentManagement from './EquipmentManagement.jsx';
import LibraryManagement from './LibraryManagement.jsx';
import AllReservations from './AllReservations.jsx';
import * as mock from '../data/mockData.js';

export default function AdminDashboard() {
  const [equipment, setEquipment] = useState(mock.equipment ?? []);
  const [libraries, setLibraries] = useState(mock.libraries ?? []);
  const [reservations, setReservations] = useState(mock.reservations ?? []);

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
            <LibraryManagement libraries={libraries} setLibraries={setLibraries} />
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