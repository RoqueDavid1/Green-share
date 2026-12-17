import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './Authentication/LoginPage.jsx';
import RegisterPage from './Authentication/RegisterPage.jsx';
import ProtectedRoute from './Authentication/ProtectedRoute.jsx';
import WorkerDashboard from './WorkerDashboard/WorkerDashboard.jsx';
import EquipmentSearch from './WorkerDashboard/EquipmentSearch.jsx';
import EquipmentDetails from './WorkerDashboard/EquipmentDetails.jsx';
import MyReservations from './WorkerDashboard/ReservationConfirmation.jsx';
import AdminDashboard from './AdminDashboard/AdminDashboard.jsx';
import ManagerDashboard from './ManagerDashboard/ManagerDashboard.jsx';
import HomePage from './HomePage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/equipment/:id" element={<EquipmentDetails />} />
      <Route
  path="/equipment"
  element={<EquipmentSearch publicMode={true} />}
/>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/worker"
        element={
          <ProtectedRoute allowedRole="worker">
            <WorkerDashboard />
          </ProtectedRoute>
        }
      >
        <Route index element={<EquipmentSearch />} />
        <Route path="equipment/:id" element={<EquipmentDetails />} />
        <Route path="reservations" element={<MyReservations />} />
      </Route>

      <Route
        path="/admin/*"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
  path="/manager/*"
  element={
    <ProtectedRoute allowedRole="manager">
      <ManagerDashboard />
    </ProtectedRoute>
  }
/>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}