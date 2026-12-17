import { Routes, Route, Navigate } from 'react-router-dom';
import ManagerNavigation from './ManagerNavigation.jsx';
import ManagerOverview from './ManagerOverview.jsx';
import UserManagement from './UserManagement.jsx';
import LibraryManagement from './LibraryManagement.jsx';
import EquipmentManagement from './EquipmentManagement.jsx';
import ReservationManagement from './ReservationManagement.jsx';
import ManagerReports from './ManagerReports.jsx';
import './ManagerDashboard.css';

export default function ManagerDashboard() {
  return (
    <div className="manager-dashboard">
      <header>
        <h1>GreenShare Manager Dashboard 🌿</h1>
        <p>Organisation-wide management and oversight</p>
      </header>

      <ManagerNavigation />

      <main>
        <Routes>
          <Route index element={<ManagerOverview />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="libraries" element={<LibraryManagement />} />
          <Route path="equipment" element={<EquipmentManagement />} />
          <Route path="reservations" element={<ReservationManagement />} />
          <Route path="reports" element={<ManagerReports />} />
          <Route path="*" element={<Navigate to="/manager" replace />} />
        </Routes>
      </main>
    </div>
  );
}