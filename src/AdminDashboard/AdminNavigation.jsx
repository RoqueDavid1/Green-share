import { NavLink } from 'react-router-dom';

const links = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/equipment', label: 'Equipment' },
  { to: '/admin/libraries', label: 'Libraries' },
  { to: '/admin/reservations', label: 'Reservations' },
];

export default function AdminNavigation() {
  return (
    <nav style={{ display: 'flex', gap: '1rem', margin: '1rem 0' }}>
      {links.map((l) => (
        <NavLink key={l.to} to={l.to} end={l.end}
          style={({ isActive }) => ({ fontWeight: isActive ? 'bold' : 'normal' })}>
          {l.label}
        </NavLink>
      ))}
    </nav>
  );
}