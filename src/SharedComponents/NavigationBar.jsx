import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../Authentication/AuthContext.jsx';

export default function NavigationBar() {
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
    <header style={{
      padding: '1rem',
      backgroundColor: '#176b45',
      color: 'white',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    }}>
      <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>
        <strong>GreenShare</strong>
      </Link>

      <nav style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        {user?.role === 'worker' && (
          <Link
            to="/worker/reservations"
            style={{ color: 'white', textDecoration: 'none' }}
          >
            My Reservations
          </Link>
        )}

        <span>{user?.email}</span>
        <button onClick={handleLogout}>Log out</button>
      </nav>
    </header>
  );
}