import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './Authentication/LoginPage.jsx';
import ProtectedRoute from './Authentication/ProtectedRoute.jsx';
import WorkerDashboard from './WorkerDashboard/WorkerDashboard.jsx';
import AdminDashboard from './AdminDashboard/AdminDashboard.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/worker/*"
        element={
          <ProtectedRoute allowedRole="worker">
            <WorkerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}