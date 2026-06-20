import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { clearBooking } from '../store/slices/bookingSlice';

interface BookingHeaderProps {
  movieTitle?: string;
  subtitle?: string;
  step?: 1 | 2 | 3;  // 1=theatre, 2=schedule, 3=seats
  bannerUrl?: string;
}

const STEPS = 3;

export default function BookingHeader({ movieTitle, subtitle, step, bannerUrl }: BookingHeaderProps) {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleCancel = () => {
    dispatch(clearBooking());
    navigate('/');
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* Banner image */}
      {bannerUrl && (
        <div style={{ position: 'relative', height: '160px', overflow: 'hidden' }}>
          <img
            src={bannerUrl}
            alt={movieTitle}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/390/160'; }}
          />
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to bottom, rgba(28,28,46,0.6) 0%, rgba(28,28,46,0.85) 100%)',
          }} />
        </div>
      )}

      {/* Top bar */}
      <div style={{
        position: bannerUrl ? 'absolute' : 'relative',
        top: bannerUrl ? 0 : undefined,
        left: 0,
        right: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 16px',
        zIndex: 10,
      }}>
        <button
          onClick={() => navigate(-1)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', color: bannerUrl ? 'white' : '#1A1A2E' }}
        >
          <ArrowLeft size={18} />
          <span style={{ fontSize: '13px', fontWeight: 500 }}>Back</span>
        </button>
        <button
          onClick={handleCancel}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px', color: bannerUrl ? 'white' : '#6B7280' }}
        >
          Cancel
        </button>
      </div>

      {/* Movie title overlaid on banner */}
      {bannerUrl && movieTitle && (
        <div style={{ position: 'absolute', bottom: '16px', left: '16px', right: '16px', zIndex: 10 }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'white', marginBottom: '2px' }}>{movieTitle}</h2>
          {subtitle && <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.75)' }}>{subtitle}</p>}
        </div>
      )}

      {/* Progress bar */}
      {step && (
        <div style={{ height: '3px', backgroundColor: '#EBEBF5' }}>
          <div style={{
            height: '100%',
            backgroundColor: '#5B4CFF',
            width: `${(step / STEPS) * 100}%`,
            transition: 'width 0.3s ease',
          }} />
        </div>
      )}
    </div>
  );
}
