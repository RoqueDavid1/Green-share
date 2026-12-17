import { NavLink } from 'react-router-dom';

const links = [
  { to: '/manager', label: 'Overview', end: true },
  { to: '/manager/users', label: 'Users' },
  { to: '/manager/libraries', label: 'Libraries' },
  { to: '/manager/equipment', label: 'Equipment' },
  { to: '/manager/reservations', label: 'Reservations' },
  { to: '/manager/reports', label: 'Reports' },
];

export default function ManagerNavigation() {
  return (
    <nav className="manager-navigation">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          style={({ isActive }) => ({
            fontWeight: isActive ? 'bold' : 'normal',
            textDecoration: isActive ? 'underline' : 'none',
          })}
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}