import { useDispatch, useSelector } from 'react-redux';
import { toggleSeat } from '../store/slices/bookingSlice';
import type { RootState } from '../store';
import type { SeatInfo } from '../types';
import { MAX_SEATS, SEAT_ROWS, SEAT_COLS_COUNT, AISLE_AFTER_COL } from '../constants';
import toast from 'react-hot-toast';

interface SeatGridProps {
  seatMap: SeatInfo[];
}

export default function SeatGrid({ seatMap }: SeatGridProps) {
  const dispatch = useDispatch();
  const selectedSeats = useSelector((state: RootState) => state.booking.selectedSeats);

  const getSeat = (row: string, col: number): SeatInfo | undefined =>
    seatMap.find((s) => s.row === row && s.col === col);

  const handleSeatClick = (seat: SeatInfo) => {
    if (seat.status === 'occupied' || seat.status === 'locked') return;

    if (!selectedSeats.includes(seat.id) && selectedSeats.length >= MAX_SEATS) {
      toast.error(`You can select a maximum of ${MAX_SEATS} seats`, { id: 'max-seats' });
      return;
    }

    dispatch(toggleSeat(seat.id));
  };

  const getSeatStyle = (seat: SeatInfo): React.CSSProperties => {
    const isSelected = selectedSeats.includes(seat.id);

    if (isSelected) return {
      backgroundColor: '#5B4CFF',
      border: '1.5px solid #5B4CFF',
      color: 'white',
      cursor: 'pointer',
    };
    if (seat.status === 'occupied') return {
      backgroundColor: '#D1D5DB',
      border: '1.5px solid #D1D5DB',
      color: '#9CA3AF',
      cursor: 'not-allowed',
    };
    if (seat.status === 'locked') return {
      backgroundColor: '#FEF3C7',
      border: '1.5px solid #F59E0B',
      color: '#92400E',
      cursor: 'not-allowed',
    };
    return {
      backgroundColor: 'transparent',
      border: '1.5px solid #9CA3AF',
      color: '#6B7280',
      cursor: 'pointer',
    };
  };

  return (
    <div id="seat-grid" style={{ overflowX: 'auto' }} className="scrollbar-hide">
      {/* Row labels + seats */}
      <div style={{ display: 'inline-block', minWidth: '100%' }}>
        {SEAT_ROWS.map((row) => (
          <div key={row} style={{ display: 'flex', alignItems: 'center', gap: '3px', marginBottom: '3px' }}>
            {/* Row label */}
            <span style={{
              width: '16px',
              fontSize: '10px',
              color: '#9CA3AF',
              fontWeight: 500,
              flexShrink: 0,
              textAlign: 'center',
            }}>
              {row}
            </span>

            {/* Seats */}
            {Array.from({ length: SEAT_COLS_COUNT }, (_, i) => i + 1).map((col) => {
              const seat = getSeat(row, col);
              if (!seat) return null;

              return (
                <div key={col} style={{ display: 'flex', alignItems: 'center' }}>
                  {/* Aisle gap */}
                  {col === AISLE_AFTER_COL + 1 && (
                    <div style={{ width: '8px', flexShrink: 0 }} />
                  )}
                  <button
                    id={`seat-${seat.id}`}
                    onClick={() => handleSeatClick(seat)}
                    title={seat.id}
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '8px',
                      fontWeight: 600,
                      flexShrink: 0,
                      transition: 'all 0.15s',
                      ...getSeatStyle(seat),
                    }}
                    disabled={seat.status === 'occupied' || seat.status === 'locked'}
                  >
                    {col}
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div style={{
        display: 'flex',
        gap: '20px',
        justifyContent: 'center',
        marginTop: '16px',
        padding: '12px 16px',
        backgroundColor: '#F9F9FD',
        borderRadius: '8px',
      }}>
        {[
          { color: 'transparent', border: '#9CA3AF', label: 'Available' },
          { color: '#D1D5DB', border: '#D1D5DB', label: 'Occupied' },
          { color: '#5B4CFF', border: '#5B4CFF', label: 'Selected' },
        ].map(({ color, border, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{
              width: '14px',
              height: '14px',
              borderRadius: '3px',
              backgroundColor: color,
              border: `1.5px solid ${border}`,
            }} />
            <span style={{ fontSize: '11px', color: '#6B7280' }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
