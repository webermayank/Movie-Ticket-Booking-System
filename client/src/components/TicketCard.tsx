import { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { Monitor, MapPin, Calendar } from 'lucide-react';
import type { Booking, Show, Movie, Theatre } from '../types';

interface TicketCardProps {
  booking: Booking;
  onCancel?: () => void;
}

function useQRCode(text: string, canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, text, { width: 80, margin: 1 });
    }
  }, [text, canvasRef]);
}

export default function TicketCard({ booking, onCancel }: TicketCardProps) {
  const qrRef = useRef<HTMLCanvasElement>(null);
  useQRCode(booking.transactionId, qrRef);

  const show = booking.show as Show;
  const movie = show?.movie as Movie;
  const theatre = show?.theatre as Theatre;

  const formatDate = (d: string) => {
    return new Date(d).toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric',
    });
  };

  return (
    <div
      id={`ticket-${booking._id}`}
      style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
        marginBottom: '16px',
      }}
    >
      {/* Banner */}
      <img
        src={movie?.bannerUrl || movie?.posterUrl}
        alt={movie?.title}
        style={{ width: '100%', height: '140px', objectFit: 'cover' }}
        onError={(e) => {
          (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${booking._id}/390/140`;
        }}
      />

      <div style={{ padding: '14px 16px' }}>
        {/* Title */}
        <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1A1A2E', marginBottom: '10px' }}>
          {movie?.title}
        </h3>

        {/* Details */}
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '4px' }}>
          <MapPin size={12} color="#6B7280" />
          <span style={{ fontSize: '12px', color: '#6B7280' }}>{theatre?.name}</span>
          <span style={{ fontSize: '12px', color: '#6B7280', marginLeft: '4px' }}>
            Screen {show?.screenNo} · {show?.format}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '12px' }}>
          <Calendar size={12} color="#6B7280" />
          <span style={{ fontSize: '12px', color: '#6B7280' }}>{formatDate(show?.date)}</span>
          <span style={{ fontSize: '12px', color: '#1A1A2E', fontWeight: 500 }}>{show?.time}</span>
        </div>

        {/* Seats + QR + Price */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <p style={{ fontSize: '11px', color: '#6B7280', marginBottom: '6px' }}>Seats</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
              {booking.seats.map((s) => (
                <span
                  key={s}
                  style={{
                    backgroundColor: '#EEF0FF',
                    color: '#5B4CFF',
                    fontSize: '12px',
                    fontWeight: 600,
                    padding: '3px 10px',
                    borderRadius: '20px',
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
            <p style={{ fontSize: '11px', color: '#6B7280' }}>Amount Paid</p>
            <p style={{ fontSize: '15px', fontWeight: 700, color: '#1A1A2E' }}>₹{booking.totalAmount}</p>
          </div>
          {/* QR Code */}
          <canvas ref={qrRef} style={{ borderRadius: '6px' }} />
        </div>

        {/* Transaction info */}
        <div style={{
          borderTop: '1px dashed #E5E7EB',
          marginTop: '12px',
          paddingTop: '10px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
        }}>
          <div>
            <p style={{ fontSize: '10px', color: '#9CA3AF' }}>Transaction Date</p>
            <p style={{ fontSize: '11px', color: '#6B7280' }}>
              {new Date(booking.bookedAt).toLocaleString('en-US', {
                month: 'numeric', day: 'numeric', year: 'numeric',
                hour: 'numeric', minute: '2-digit',
              })}
            </p>
          </div>

          {booking.status === 'active' && onCancel && (
            <button
              id={`cancel-booking-${booking._id}`}
              onClick={onCancel}
              style={{
                border: '1.5px solid #EF4444',
                color: '#EF4444',
                backgroundColor: 'transparent',
                borderRadius: '6px',
                padding: '6px 14px',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Cancel Booking
            </button>
          )}

          {booking.status === 'cancelled' && (
            <span style={{
              fontSize: '12px',
              color: '#EF4444',
              fontWeight: 500,
              backgroundColor: '#FEF2F2',
              padding: '4px 10px',
              borderRadius: '20px',
            }}>
              Cancelled
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
