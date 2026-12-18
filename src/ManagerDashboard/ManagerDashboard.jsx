import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../Authentication/AuthContext.jsx';
import ManagerNavigation from './ManagerNavigation.jsx';
import ManagerOverview from './ManagerOverview.jsx';
import UserManagement from './UserManagement.jsx';
import LibraryManagement from './LibraryManagement.jsx';
import EquipmentManagement from './EquipmentManagement.jsx';
import ReservationManagement from './ReservationManagement.jsx';
import ManagerReports from './ManagerReports.jsx';
import './ManagerDashboard.css';

export default function ManagerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className="manager-dashboard">
      <header>
        <h1>GreenShare Manager Dashboard 🌿</h1>
        <p>Organisation-wide management and oversight</p>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '15px',
          marginTop: '20px'
        }}>
          <span>{user?.email}</span>

          <button
            onClick={handleLogout}
            style={{
              padding: '10px 20px',
              backgroundColor: 'white',
              color: '#205b37',
              border: 'none',
              borderRadius: '7px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            Sign Out
          </button>
        </div>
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