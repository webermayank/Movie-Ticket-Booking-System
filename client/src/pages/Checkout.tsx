import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { setConfirmedBooking } from '../store/slices/bookingSlice';
import { seatApi, paymentApi } from '../api';
import PaymentForm from '../components/PaymentForm';
import PriceSummary from '../components/PriceSummary';
import BookingHeader from '../components/BookingHeader';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { selectedShow, selectedSeats, convenienceFee, total, pricePerSeat } = useSelector(
    (state: RootState) => state.booking
  );

  if (!selectedShow || selectedSeats.length === 0) {
    navigate('/');
    return null;
  }

  const handlePayment = async (formData: {
    cardNumber: string;
    cardHolder: string;
    expiry: string;
    cvv: string;
    method: 'card' | 'wallet';
  }) => {
    setLoading(true);
    try {
      // First reserve seats to acquire Redis locks
      await seatApi.reserve({ showId: selectedShow._id, seats: selectedSeats });

      // Process payment (includes MongoDB transaction internally)
      const res = await paymentApi.process({
        showId: selectedShow._id,
        seats: selectedSeats,
        cardNumber: formData.cardNumber,
        cardHolder: formData.cardHolder,
        expiry: formData.expiry,
        method: formData.method,
      });

      const { booking, transactionId } = res.data.data;
      dispatch(setConfirmedBooking({ booking, transactionId }));
      navigate('/payment-success');
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Payment failed';

      if (status === 409) {
        toast.error(msg);
        // Release locks if partial
        await seatApi.release({ showId: selectedShow._id, seats: selectedSeats }).catch(() => {});
      } else if (status === 402) {
        // Simulated payment failure — navigate to failure page
        navigate('/payment-failed');
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#F5F5FA', minHeight: '100vh', paddingBottom: '80px' }}>
      <BookingHeader />

      <div style={{ padding: '16px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#1A1A2E', marginBottom: '20px' }}>
          Checkout
        </h1>

        {/* Summary card */}
        <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '16px', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A2E', marginBottom: '12px' }}>Summary</h2>
          <PriceSummary
            seats={selectedSeats}
            pricePerSeat={pricePerSeat}
            convenienceFee={convenienceFee}
            total={total}
          />
        </div>

        {/* Payment form */}
        <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '16px' }}>
          <PaymentForm total={total} onSubmit={handlePayment} isLoading={loading} />
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
