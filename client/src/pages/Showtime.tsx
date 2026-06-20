import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Monitor, Calendar } from 'lucide-react';
import type { RootState } from '../store';
import { selectFormat, selectShow } from '../store/slices/bookingSlice';
import { showApi } from '../api';
import type { Show } from '../types';
import BookingHeader from '../components/BookingHeader';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';

export default function ShowtimePage() {
  const [showsByScreen, setShowsByScreen] = useState<Record<number, Show[]>>({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { selectedMovie, selectedTheatre, selectedDate, selectedFormat, selectedShow } = useSelector(
    (state: RootState) => state.booking
  );

  useEffect(() => {
    if (!selectedMovie || !selectedTheatre || !selectedDate) {
      navigate('/schedule');
      return;
    }

    showApi.byTheatre(selectedTheatre._id, {
      movieId: selectedMovie._id,
      date: selectedDate,
    })
      .then((res) => {
        // Filter by format if needed
        const allScreens = res.data.data;
        if (selectedFormat) {
          const filtered: Record<number, Show[]> = {};
          Object.entries(allScreens).forEach(([screen, shows]) => {
            const f = (shows as Show[]).filter((s) => s.format === selectedFormat);
            if (f.length > 0) filtered[Number(screen)] = f;
          });
          setShowsByScreen(filtered);
        } else {
          setShowsByScreen(allScreens as Record<number, Show[]>);
        }
      })
      .catch(() => toast.error('Failed to load showtimes'))
      .finally(() => setLoading(false));
  }, [selectedMovie, selectedTheatre, selectedDate, selectedFormat]);

  if (!selectedMovie || !selectedTheatre) return null;

  const formatDate = (d: string) => new Date(d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const handleShowSelect = (show: Show) => {
    dispatch(selectShow(show));
  };

  const handleGetTickets = () => {
    if (!selectedShow) {
      toast.error('Please select a showtime');
      return;
    }
    navigate('/seats');
  };

  return (
    <div style={{ backgroundColor: '#F5F5FA', minHeight: '100vh', paddingBottom: '80px' }}>
      <BookingHeader
        movieTitle={selectedMovie.title}
        step={2}
        bannerUrl={selectedMovie.bannerUrl || selectedMovie.posterUrl}
      />

      {/* Theatre + date info */}
      <div style={{ padding: '14px 16px', backgroundColor: 'white', borderBottom: '1px solid #F0F0F0' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Monitor size={14} color="#6B7280" />
            <span style={{ fontSize: '12px', color: '#6B7280' }}>{selectedTheatre.name}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Calendar size={14} color="#6B7280" />
            <span style={{ fontSize: '12px', color: '#6B7280' }}>
              {selectedDate ? formatDate(selectedDate) : ''}
            </span>
          </div>
        </div>
      </div>

      <div style={{ padding: '20px 16px 0' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#1A1A2E', marginBottom: '16px' }}>
          Choose Schedule
        </h2>

        {/* Format selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#1A1A2E' }}>Format</span>
          <div style={{ display: 'flex', gap: '8px' }}>
            {['2D', '3D'].map((fmt) => (
              <button
                key={fmt}
                id={`format-selector-${fmt}`}
                onClick={() => dispatch(selectFormat(fmt as '2D' | '3D'))}
                style={{
                  padding: '5px 18px',
                  borderRadius: '6px',
                  border: `1.5px solid ${selectedFormat === fmt ? '#5B4CFF' : '#E5E7EB'}`,
                  color: selectedFormat === fmt ? 'white' : '#6B7280',
                  backgroundColor: selectedFormat === fmt ? '#5B4CFF' : 'white',
                  fontWeight: 600,
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                {fmt}
              </button>
            ))}
          </div>
          <span style={{ marginLeft: 'auto', fontSize: '12px', color: '#6B7280' }}>
            ₹{selectedTheatre.basePrice['2D']} – ₹{selectedTheatre.basePrice['3D']}
          </span>
        </div>

        {/* Shows grouped by screen */}
        {loading ? (
          <p style={{ color: '#9CA3AF', textAlign: 'center', padding: '20px 0' }}>Loading showtimes...</p>
        ) : Object.keys(showsByScreen).length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <p style={{ color: '#9CA3AF', fontSize: '14px' }}>No showtimes available</p>
            <p style={{ color: '#C4C4C4', fontSize: '12px', marginTop: '4px' }}>Try selecting a different date or format</p>
          </div>
        ) : (
          Object.entries(showsByScreen).map(([screenNo, shows]) => (
            <div key={screenNo} style={{ marginBottom: '20px' }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: '#1A1A2E', marginBottom: '10px' }}>
                Screen {screenNo}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {(shows as Show[]).map((show) => {
                  const isSelected = selectedShow?._id === show._id;
                  return (
                    <button
                      key={show._id}
                      id={`show-${show._id}`}
                      onClick={() => handleShowSelect(show)}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: `1.5px solid ${isSelected ? '#5B4CFF' : '#E5E7EB'}`,
                        color: isSelected ? 'white' : '#1A1A2E',
                        backgroundColor: isSelected ? '#5B4CFF' : 'white',
                        fontSize: '12px',
                        fontWeight: 500,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >
                      {show.time}
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Sticky CTA */}
      <div style={{ position: 'fixed', bottom: '65px', left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: '390px', padding: '0 16px' }}>
        <button id="get-tickets-showtime-btn" onClick={handleGetTickets} className="btn-primary">
          Get Tickets
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
