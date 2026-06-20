interface PriceSummaryProps {
  seats: string[];
  pricePerSeat: number;
  convenienceFee: number;
  total: number;
}

export default function PriceSummary({ seats, pricePerSeat, convenienceFee, total }: PriceSummaryProps) {
  return (
    <div id="price-summary" style={{ padding: '16px', backgroundColor: 'white', borderRadius: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{ fontSize: '13px', color: '#6B7280' }}>
          {seats.length}x Tickets
        </span>
        <span style={{ fontSize: '13px', color: '#1A1A2E', fontWeight: 500 }}>
          ₹{seats.length * pricePerSeat}
        </span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
        <span style={{ fontSize: '13px', color: '#6B7280' }}>Booking Fee</span>
        <span style={{ fontSize: '13px', color: '#1A1A2E', fontWeight: 500 }}>₹{convenienceFee}</span>
      </div>
      <div style={{ borderTop: '1px solid #F0F0F0', paddingTop: '12px', display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '15px', fontWeight: 700, color: '#1A1A2E' }}>Total</span>
        <span style={{ fontSize: '15px', fontWeight: 700, color: '#1A1A2E' }}>₹{total}</span>
      </div>
    </div>
  );
}
