import { useEffect, useState } from 'react';
import { bookingApi } from '../api';
import type { Booking } from '../types';
import TicketCard from '../components/TicketCard';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';

type BookingTab = 'active' | 'past';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<BookingTab>('active');
  const [cancelling, setCancelling] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      const res = await bookingApi.myBookings();
      setBookings(res.data.data);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    setCancelling(bookingId);
    try {
      await bookingApi.cancel(bookingId);
      toast.success('Booking cancelled');
      fetchBookings();
    } catch {
      toast.error('Failed to cancel booking');
    } finally {
      setCancelling(null);
    }
  };

  const activeBookings = bookings.filter((b) => b.status === 'active');
  const pastBookings = bookings.filter((b) => b.status !== 'active');
  const displayedBookings = activeTab === 'active' ? activeBookings : pastBookings;

  return (
    <div style={{ backgroundColor: '#F5F5FA', minHeight: '100vh', paddingBottom: '80px' }}>
      {/* Header */}
      <div style={{ padding: '16px', backgroundColor: 'white', borderBottom: '1px solid #F0F0F0' }}>
        <div style={{ display: 'flex', gap: '0' }}>
          {([['active', 'My Bookings'], ['past', 'Past Bookings']] as [BookingTab, string][]).map(([t, label]) => (
            <button
              key={t}
              id={`booking-tab-${t}`}
              onClick={() => setActiveTab(t)}
              style={{
                flex: 1,
                padding: '10px',
                background: 'none',
                border: 'none',
                borderBottom: `2px solid ${activeTab === t ? '#5B4CFF' : 'transparent'}`,
                color: activeTab === t ? '#5B4CFF' : '#9CA3AF',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '16px' }}>
        {loading ? (
          [1, 2].map((i) => (
            <div key={i} style={{ height: '280px', backgroundColor: '#E5E7EB', borderRadius: '16px', marginBottom: '16px' }} />
          ))
        ) : displayedBookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <p style={{ fontSize: '48px', marginBottom: '12px' }}>🎟️</p>
            <p style={{ fontSize: '16px', fontWeight: 600, color: '#1A1A2E', marginBottom: '4px' }}>
              No {activeTab === 'active' ? 'active' : 'past'} bookings
            </p>
            <p style={{ fontSize: '13px', color: '#9CA3AF' }}>
              {activeTab === 'active' ? 'Book a movie to see your tickets here' : 'Completed bookings will appear here'}
            </p>
          </div>
        ) : (
          displayedBookings.map((booking) => (
            <TicketCard
              key={booking._id}
              booking={booking}
              onCancel={booking.status === 'active' ? () => handleCancel(booking._id) : undefined}
            />
          ))
        )}
      </div>

      <BottomNav />
    </div>
  );
}
