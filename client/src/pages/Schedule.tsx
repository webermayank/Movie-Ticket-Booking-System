import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { MapPin } from 'lucide-react';
import type { RootState } from '../store';
import { selectTheatre, selectDate } from '../store/slices/bookingSlice';
import { theatreApi } from '../api';
import type { Theatre } from '../types';
import BookingHeader from '../components/BookingHeader';
import DateSelector from '../components/DateSelector';
import TheatreCard from '../components/TheatreCard';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';

export default function SchedulePage() {
  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { selectedMovie, selectedDate, selectedTheatre, selectedFormat } = useSelector(
    (state: RootState) => state.booking
  );

  // Set default date to today
  useEffect(() => {
    if (!selectedDate) {
      const today = new Date().toISOString().split('T')[0];
      dispatch(selectDate(today));
    }
  }, []);

  useEffect(() => {
    theatreApi.list()
      .then((res) => setTheatres(res.data.data))
      .catch(() => toast.error('Failed to load theatres'))
      .finally(() => setLoading(false));
  }, []);

  if (!selectedMovie) {
    navigate('/');
    return null;
  }

  const handleTheatreSelect = (theatre: Theatre) => {
    dispatch(selectTheatre(theatre));
  };

  const handleGetTickets = () => {
    if (!selectedTheatre) {
      toast.error('Please select a theatre');
      return;
    }
    if (!selectedDate) {
      toast.error('Please select a date');
      return;
    }
    navigate('/showtime');
  };

  const movie = selectedMovie;

  return (
    <div style={{ backgroundColor: '#F5F5FA', minHeight: '100vh', paddingBottom: '80px' }}>
      <BookingHeader
        movieTitle={movie.title}
        subtitle={movie.genre.join(', ')}
        step={1}
        bannerUrl={movie.bannerUrl || movie.posterUrl}
      />

      <div style={{ padding: '20px 16px 0' }}>
        {/* Date selector */}
        <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#1A1A2E', marginBottom: '14px' }}>
          Select Movie Theatre
        </h2>
        <DateSelector
          selectedDate={selectedDate}
          onSelectDate={(d) => dispatch(selectDate(d))}
        />

        {/* Theatre list */}
        <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {loading ? (
            [1, 2, 3, 4].map((i) => (
              <div key={i} style={{ height: '72px', backgroundColor: '#E5E7EB', borderRadius: '12px' }} />
            ))
          ) : theatres.length > 0 ? (
            theatres.map((theatre) => (
              <TheatreCard
                key={theatre._id}
                theatre={theatre}
                format={selectedFormat || '2D'}
                onClick={() => handleTheatreSelect(theatre)}
                isSelected={selectedTheatre?._id === theatre._id}
              />
            ))
          ) : (
            <p style={{ color: '#9CA3AF', fontSize: '13px', textAlign: 'center', padding: '20px 0' }}>
              No theatres available
            </p>
          )}
        </div>
      </div>

      {/* Sticky CTA */}
      <div style={{ position: 'fixed', bottom: '65px', left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: '390px', padding: '0 16px' }}>
        <button id="get-tickets-schedule-btn" onClick={handleGetTickets} className="btn-primary">
          Get Tickets
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
