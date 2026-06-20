import { NavLink } from 'react-router-dom';
import { Home, Ticket, Heart, User } from 'lucide-react';

export default function BottomNav() {
  return (
    <nav
      id="bottom-nav"
      style={{
        position: 'fixed',
        bottom: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: '390px',
        backgroundColor: '#1C1C2E',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        padding: '10px 0 16px',
        zIndex: 50,
      }}
    >
      {[
        { to: '/', icon: <Home size={22} />, label: 'Home' },
        { to: '/bookings', icon: <Ticket size={22} />, label: 'Tickets' },
        { to: '/favorites', icon: <Heart size={22} />, label: 'Favorites' },
        { to: '/profile', icon: <User size={22} />, label: 'Profile' },
      ].map(({ to, icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          id={`nav-${label.toLowerCase()}`}
          style={({ isActive }) => ({
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '2px',
            color: isActive ? '#5B4CFF' : 'rgba(255,255,255,0.45)',
            textDecoration: 'none',
            fontSize: '10px',
            fontWeight: 500,
            padding: '4px 16px',
            transition: 'color 0.2s',
          })}
        >
          {icon}
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
