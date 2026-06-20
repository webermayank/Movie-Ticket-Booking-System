import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { CheckCircle, MapPin, Calendar, Monitor } from 'lucide-react';
import QRCode from 'qrcode';
import type { RootState } from '../store';
import { clearBooking } from '../store/slices/bookingSlice';
import BottomNav from '../components/BottomNav';
import type { Movie, Theatre, Show } from '../types';

export default function PaymentSuccessPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const qrRef = useRef<HTMLCanvasElement>(null);

  const { confirmedBooking, transactionId } = useSelector((state: RootState) => state.booking);

  useEffect(() => {
    if (!confirmedBooking) {
      navigate('/');
      return;
    }
    if (qrRef.current && transactionId) {
      QRCode.toCanvas(qrRef.current, transactionId, { width: 90, margin: 1 });
    }
  }, [confirmedBooking, transactionId]);

  const handleClose = () => {
    dispatch(clearBooking());
    navigate('/');
  };

  if (!confirmedBooking) return null;

  const show = confirmedBooking.show as Show;
  const movie = show?.movie as Movie;
  const theatre = show?.theatre as Theatre;

  return (
    <div style={{ backgroundColor: '#1C1C2E', minHeight: '100vh', paddingBottom: '80px', padding: '20px 16px 80px' }}>
      {/* Close button */}
      <div style={{ textAlign: 'right', marginBottom: '16px' }}>
        <button
          id="close-success-btn"
          onClick={handleClose}
          style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: '14px' }}
        >
          Close
        </button>
      </div>

      {/* Success card */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '20px',
        overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
      }}>
        {/* Success icon */}
        <div style={{ padding: '24px 20px 12px', textAlign: 'center' }}>
          <CheckCircle size={48} color="#22C55E" fill="#22C55E" style={{ marginBottom: '8px' }} />
          <h1 style={{ fontSize: '18px', fontWeight: 700, color: '#1A1A2E' }}>Payment Successful!</h1>
        </div>

        {/* Movie banner */}
        <img
          src={movie?.bannerUrl || movie?.posterUrl}
          alt={movie?.title}
          style={{ width: '100%', height: '140px', objectFit: 'cover' }}
          onError={(e) => { (e.target as HTMLImageElement).src = `https://picsum.photos/390/140`; }}
        />

        <div style={{ padding: '16px' }}>
          {/* Movie title */}
          <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#1A1A2E', marginBottom: '10px' }}>
            {movie?.title}
          </h2>

          {/* Details grid */}
          <div style={{ display: 'flex', gap: '6px', marginBottom: '4px', alignItems: 'center' }}>
            <MapPin size={12} color="#6B7280" />
            <span style={{ fontSize: '12px', color: '#6B7280' }}>{theatre?.name}</span>
          </div>
          <p style={{ fontSize: '12px', color: '#6B7280', marginBottom: '10px' }}>
            Screen {show?.screenNo} · {show?.format}  ·  {show?.time}
          </p>

          {/* Seats + QR */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: '11px', color: '#9CA3AF', marginBottom: '6px' }}>Seats</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '10px', maxWidth: '200px' }}>
                {confirmedBooking.seats.map((s) => (
                  <span key={s} style={{
                    backgroundColor: '#EEF0FF', color: '#5B4CFF',
                    fontSize: '12px', fontWeight: 600, padding: '3px 10px', borderRadius: '20px',
                  }}>{s}</span>
                ))}
              </div>
              <p style={{ fontSize: '11px', color: '#9CA3AF' }}>Amount Paid</p>
              <p style={{ fontSize: '15px', fontWeight: 700, color: '#1A1A2E' }}>
                ₹{confirmedBooking.totalAmount}
              </p>
            </div>
            <canvas ref={qrRef} style={{ borderRadius: '8px' }} />
          </div>

          {/* Dashed divider */}
          <div style={{ borderTop: '1px dashed #E5E7EB', margin: '14px 0' }} />

          {/* Transaction date */}
          <p style={{ fontSize: '11px', color: '#9CA3AF' }}>Transaction Date:</p>
          <p style={{ fontSize: '12px', color: '#6B7280' }}>
            {new Date(confirmedBooking.bookedAt).toLocaleString('en-US', {
              month: 'numeric', day: 'numeric', year: 'numeric',
              hour: 'numeric', minute: '2-digit',
            })}
          </p>
        </div>
      </div>

      {/* Info text */}
      <p style={{ color: '#5B4CFF', fontSize: '12px', textAlign: 'center', marginTop: '20px', lineHeight: 1.5 }}>
        You may view all purchased tickets in the ticket page.
      </p>

      <BottomNav />
    </div>
  );
}
