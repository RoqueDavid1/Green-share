import { useAuth } from '../Authentication/AuthContext.jsx';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  return (
    <div>
      <h1>Admin Dashboard</h1>
      <p>Welcome, {user.name}</p>
      <button onClick={logout}>Log out</button>
    </div>
  );
}