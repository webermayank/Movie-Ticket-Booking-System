import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, ChevronRight } from 'lucide-react';
import type { RootState } from '../store';
import { logout } from '../store/slices/authSlice';
import BottomNav from '../components/BottomNav';

export default function ProfilePage() {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div style={{ backgroundColor: '#F5F5FA', minHeight: '100vh', paddingBottom: '80px' }}>
      {/* Avatar + name */}
      <div style={{
        backgroundColor: '#1C1C2E',
        padding: '40px 24px 32px',
        textAlign: 'center',
      }}>
        <div style={{
          width: '72px', height: '72px', borderRadius: '50%',
          backgroundColor: '#5B4CFF', display: 'flex', alignItems: 'center',
          justifyContent: 'center', margin: '0 auto 12px',
        }}>
          <User size={36} color="white" />
        </div>
        <h1 style={{ fontSize: '18px', fontWeight: 700, color: 'white', marginBottom: '4px' }}>
          {user?.name || 'User'}
        </h1>
        <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>{user?.email}</p>
      </div>

      {/* Menu items */}
      <div style={{ padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {[
          { label: 'My Bookings', onClick: () => navigate('/bookings') },
          { label: 'Favorites', onClick: () => navigate('/favorites') },
        ].map(({ label, onClick }) => (
          <button
            key={label}
            onClick={onClick}
            style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              backgroundColor: 'white', borderRadius: '12px', padding: '16px',
              border: 'none', cursor: 'pointer', width: '100%',
              boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
            }}
          >
            <span style={{ fontSize: '14px', color: '#1A1A2E', fontWeight: 500 }}>{label}</span>
            <ChevronRight size={18} color="#9CA3AF" />
          </button>
        ))}

        <button
          id="logout-btn"
          onClick={handleLogout}
          style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            backgroundColor: 'white', borderRadius: '12px', padding: '16px',
            border: 'none', cursor: 'pointer', width: '100%',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <LogOut size={16} color="#EF4444" />
            <span style={{ fontSize: '14px', color: '#EF4444', fontWeight: 500 }}>Logout</span>
          </div>
          <ChevronRight size={18} color="#9CA3AF" />
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
