import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { XCircle } from 'lucide-react';
import { clearSeats } from '../store/slices/bookingSlice';
import BottomNav from '../components/BottomNav';

export default function PaymentFailedPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleRetry = () => {
    // Go back to checkout, seats are still selected
    navigate('/checkout');
  };

  const handleGoHome = () => {
    dispatch(clearSeats());
    navigate('/');
  };

  return (
    <div style={{ backgroundColor: '#1C1C2E', minHeight: '100vh', paddingBottom: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 16px 80px' }}>
      <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '32px 24px', textAlign: 'center', width: '100%', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
        <XCircle size={56} color="#EF4444" style={{ marginBottom: '16px' }} />
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#1A1A2E', marginBottom: '8px' }}>
          Payment Failed
        </h1>
        <p style={{ fontSize: '14px', color: '#6B7280', lineHeight: 1.6, marginBottom: '24px' }}>
          Your payment could not be processed. Please check your card details and try again.
        </p>
        <p style={{ fontSize: '12px', color: '#9CA3AF', marginBottom: '24px' }}>
          Your seat selection has been preserved. Your selected seats will remain reserved for a few minutes.
        </p>
        <button
          id="retry-payment-btn"
          onClick={handleRetry}
          className="btn-primary"
          style={{ marginBottom: '12px' }}
        >
          Try Again
        </button>
        <button
          id="go-home-btn"
          onClick={handleGoHome}
          style={{
            width: '100%', padding: '14px', border: 'none',
            backgroundColor: 'transparent', color: '#6B7280',
            fontSize: '14px', cursor: 'pointer',
          }}
        >
          Back to Home
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
