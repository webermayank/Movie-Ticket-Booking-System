import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { seatApi } from '../api';
import type { SeatInfo } from '../types';
import BookingHeader from '../components/BookingHeader';
import SeatGrid from '../components/SeatGrid';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';

export default function SeatSelectionPage() {
  const [seatMap, setSeatMap] = useState<SeatInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const { selectedMovie, selectedShow, selectedSeats, pricePerSeat, total } = useSelector(
    (state: RootState) => state.booking
  );

  useEffect(() => {
    if (!selectedShow) {
      navigate('/showtime');
      return;
    }

    seatApi.getSeatMap(selectedShow._id)
      .then((res) => setSeatMap(res.data.data.seatMap))
      .catch(() => toast.error('Failed to load seat map'))
      .finally(() => setLoading(false));
  }, [selectedShow]);

  const handleViewSummary = () => {
    if (selectedSeats.length === 0) {
      toast.error('Please select at least one seat');
      return;
    }
    navigate('/booking-summary');
  };

  if (!selectedMovie || !selectedShow) return null;

  return (
    <div style={{ backgroundColor: '#F5F5FA', minHeight: '100vh', paddingBottom: '90px' }}>
      <BookingHeader step={3} />

      {/* Page header */}
      <div style={{ padding: '16px', backgroundColor: 'white', borderBottom: '1px solid #F0F0F0' }}>
        <h1 style={{ fontSize: '18px', fontWeight: 700, color: '#1A1A2E', marginBottom: '4px' }}>
          Select Seats
        </h1>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12px', color: '#5B4CFF', fontWeight: 500 }}>
            Screen {selectedShow.screenNo}
          </span>
          <span style={{ fontSize: '12px', color: '#6B7280' }}>{selectedShow.time}</span>
          <span style={{ fontSize: '12px', color: '#1A1A2E', fontWeight: 600 }}>₹{pricePerSeat}/seat</span>
        </div>
      </div>

      {/* Screen indicator */}
      <div style={{ padding: '16px 16px 8px', textAlign: 'center' }}>
        {/* Curved screen */}
        <div style={{ position: 'relative', marginBottom: '8px' }}>
          <svg viewBox="0 0 300 30" style={{ width: '100%', maxWidth: '300px' }}>
            <path
              d="M 10 25 Q 150 0 290 25"
              stroke="#5B4CFF"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
          <p style={{ fontSize: '11px', color: '#9CA3AF', letterSpacing: '2px', marginTop: '2px' }}>SCREEN</p>
        </div>
      </div>

      {/* Seat grid */}
      <div style={{ padding: '0 12px' }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: '#9CA3AF', padding: '40px 0' }}>Loading seats...</p>
        ) : (
          <SeatGrid seatMap={seatMap} />
        )}
      </div>

      {/* Sticky bottom bar */}
      <div style={{
        position: 'fixed',
        bottom: '65px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: '390px',
        backgroundColor: 'white',
        borderTop: '1px solid #F0F0F0',
        padding: '12px 16px',
      }}>
        {selectedSeats.length > 0 && (
          <p style={{ fontSize: '12px', color: '#6B7280', marginBottom: '8px', textAlign: 'center' }}>
            {selectedSeats.length} seat(s) selected · <strong style={{ color: '#1A1A2E' }}>₹{total}</strong>
          </p>
        )}
        <button id="view-summary-btn" onClick={handleViewSummary} className="btn-primary">
          View Booking Summary
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
