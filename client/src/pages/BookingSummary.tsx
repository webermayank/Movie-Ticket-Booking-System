import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Monitor, MapPin, Calendar } from 'lucide-react';
import type { RootState } from '../store';
import PriceSummary from '../components/PriceSummary';
import BottomNav from '../components/BottomNav';
import BookingHeader from '../components/BookingHeader';
import type { Theatre, Show, Movie } from '../types';

export default function BookingSummaryPage() {
  const navigate = useNavigate();

  const {
    selectedMovie, selectedTheatre, selectedShow, selectedSeats,
    selectedFormat, selectedDate, pricePerSeat, convenienceFee, total, ticketSubtotal,
  } = useSelector((state: RootState) => state.booking);

  if (!selectedMovie || !selectedTheatre || !selectedShow) {
    navigate('/');
    return null;
  }

  const movie = selectedMovie as Movie;
  const theatre = selectedTheatre as Theatre;
  const show = selectedShow as Show;

  const formatDate = (d: string) => new Date(d).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  return (
    <div style={{ backgroundColor: '#F5F5FA', minHeight: '100vh', paddingBottom: '90px' }}>
      <BookingHeader step={3} />

      <div style={{ padding: '16px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#1A1A2E', marginBottom: '20px' }}>
          Booking Summary
        </h1>

        {/* Movie banner card */}
        <div style={{ backgroundColor: 'white', borderRadius: '16px', overflow: 'hidden', marginBottom: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <img
            src={movie.bannerUrl || movie.posterUrl}
            alt={movie.title}
            style={{ width: '100%', height: '160px', objectFit: 'cover' }}
            onError={(e) => { (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${movie._id}/390/160`; }}
          />
          <div style={{ padding: '14px 16px' }}>
            <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#1A1A2E', marginBottom: '10px' }}>
              {movie.title}
            </h2>

            <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '4px' }}>
              <MapPin size={13} color="#6B7280" />
              <span style={{ fontSize: '12px', color: '#6B7280' }}>{theatre.name}</span>
            </div>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '10px' }}>
              <Calendar size={13} color="#6B7280" />
              <span style={{ fontSize: '12px', color: '#6B7280' }}>
                {selectedDate ? formatDate(selectedDate) : ''}
              </span>
            </div>

            <div style={{ fontSize: '12px', color: '#6B7280', marginBottom: '10px' }}>
              <span>Screen {show.screenNo} · {show.time} · {selectedFormat}</span>
            </div>

            {/* Selected seats */}
            <div style={{ marginBottom: '2px' }}>
              <p style={{ fontSize: '12px', color: '#6B7280', marginBottom: '6px' }}>Seats</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {selectedSeats.map((seat) => (
                  <span
                    key={seat}
                    style={{
                      backgroundColor: '#EEF0FF',
                      color: '#5B4CFF',
                      fontSize: '12px',
                      fontWeight: 600,
                      padding: '4px 12px',
                      borderRadius: '20px',
                    }}
                  >
                    {seat}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Price summary */}
        <PriceSummary
          seats={selectedSeats}
          pricePerSeat={pricePerSeat}
          convenienceFee={convenienceFee}
          total={total}
        />
      </div>

      {/* Sticky CTA */}
      <div style={{
        position: 'fixed',
        bottom: '65px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: '390px',
        padding: '0 16px',
      }}>
        <button id="proceed-to-payment-btn" onClick={() => navigate('/checkout')} className="btn-primary">
          Proceed to Payment
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
