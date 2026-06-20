import { MapPin } from 'lucide-react';
import type { Theatre } from '../types';

interface TheatreCardProps {
  theatre: Theatre;
  format?: '2D' | '3D';
  onClick?: () => void;
  isSelected?: boolean;
}

export default function TheatreCard({ theatre, format = '2D', onClick, isSelected }: TheatreCardProps) {
  const price = theatre.basePrice[format];

  return (
    <button
      id={`theatre-card-${theatre._id}`}
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '14px 16px',
        background: isSelected ? '#F0EEFF' : 'white',
        border: isSelected ? '1.5px solid #5B4CFF' : '1px solid #F0F0F0',
        borderRadius: '12px',
        cursor: onClick ? 'pointer' : 'default',
        textAlign: 'left',
        width: '100%',
        transition: 'border-color 0.2s, background 0.2s',
      }}
    >
      {/* Logo */}
      <div style={{
        width: '44px',
        height: '44px',
        borderRadius: '8px',
        backgroundColor: '#1C1C2E',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        fontSize: '10px',
        fontWeight: 700,
        color: 'white',
        letterSpacing: '0.5px',
      }}>
        {theatre.logo}
      </div>

      {/* Info */}
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A2E', marginBottom: '3px' }}>
          {theatre.name}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '3px', marginBottom: '3px' }}>
          <MapPin size={11} color="#6B7280" />
          <span style={{ fontSize: '11px', color: '#6B7280' }}>{theatre.location}</span>
        </div>
        <p style={{ fontSize: '12px', color: '#1A1A2E', fontWeight: 500 }}>
          ₹{theatre.basePrice['2D']} – ₹{theatre.basePrice['3D']}
        </p>
      </div>

      {isSelected && (
        <div style={{
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          backgroundColor: '#5B4CFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      )}
    </button>
  );
}
