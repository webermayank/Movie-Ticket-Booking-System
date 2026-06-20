import { useState } from 'react';
import { CreditCard, Smartphone } from 'lucide-react';

interface PaymentFormProps {
  total: number;
  onSubmit: (data: {
    cardNumber: string;
    cardHolder: string;
    expiry: string;
    cvv: string;
    method: 'card' | 'wallet';
  }) => Promise<void>;
  isLoading: boolean;
}

export default function PaymentForm({ total, onSubmit, isLoading }: PaymentFormProps) {
  const [method, setMethod] = useState<'card' | 'wallet'>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const formatCardNumber = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 2) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!cardHolder.trim()) e.cardHolder = 'Name on card is required';
    if (cardNumber.replace(/\s/g, '').length < 16) e.cardNumber = 'Enter a valid 16-digit card number';
    if (expiry.length < 5) e.expiry = 'Enter expiry (MM/YY)';
    if (cvv.length < 3) e.cvv = 'Enter valid CVC';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ cardNumber, cardHolder, expiry, cvv, method });
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    border: 'none',
    borderBottom: '1.5px solid #E5E7EB',
    outline: 'none',
    padding: '10px 0',
    fontSize: '14px',
    color: '#1A1A2E',
    backgroundColor: 'transparent',
    borderRadius: 0,
  };
  const labelStyle: React.CSSProperties = {
    fontSize: '12px',
    color: '#6B7280',
    marginBottom: '4px',
    display: 'block',
  };
  const errorStyle: React.CSSProperties = {
    fontSize: '11px',
    color: '#EF4444',
    marginTop: '3px',
  };

  return (
    <form id="payment-form" onSubmit={handleSubmit}>
      {/* Payment method selector */}
      <p style={{ fontSize: '13px', fontWeight: 600, color: '#1A1A2E', marginBottom: '12px' }}>
        Choose payment method
      </p>
      <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
        {[
          { value: 'card', label: 'Credit/Debit Card', icon: <CreditCard size={15} /> },
          { value: 'wallet', label: 'Mobile Wallet', icon: <Smartphone size={15} /> },
        ].map(({ value, label, icon }) => (
          <label
            key={value}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              fontSize: '13px',
              color: '#1A1A2E',
            }}
          >
            <input
              type="radio"
              name="method"
              value={value}
              checked={method === value}
              onChange={() => setMethod(value as 'card' | 'wallet')}
              style={{ accentColor: '#5B4CFF', width: '16px', height: '16px' }}
            />
            {icon}
            {label}
          </label>
        ))}
      </div>

      {/* Card fields */}
      <div style={{ marginBottom: '16px' }}>
        <label style={labelStyle}>Name on card</label>
        <input
          id="card-holder"
          type="text"
          placeholder="Name on card"
          value={cardHolder}
          onChange={(e) => setCardHolder(e.target.value)}
          style={inputStyle}
        />
        {errors.cardHolder && <p style={errorStyle}>{errors.cardHolder}</p>}
      </div>

      <div style={{ marginBottom: '16px' }}>
        <label style={labelStyle}>Card number</label>
        <input
          id="card-number"
          type="text"
          placeholder="1234 5678 9012 3456"
          value={cardNumber}
          onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
          inputMode="numeric"
          style={inputStyle}
        />
        {errors.cardNumber && <p style={errorStyle}>{errors.cardNumber}</p>}
        <p style={{ fontSize: '10px', color: '#9CA3AF', marginTop: '4px' }}>
          💡 Cards ending in 0000 will simulate payment failure
        </p>
      </div>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Expiry date</label>
          <input
            id="card-expiry"
            type="text"
            placeholder="MM/YY"
            value={expiry}
            onChange={(e) => setExpiry(formatExpiry(e.target.value))}
            inputMode="numeric"
            style={inputStyle}
          />
          {errors.expiry && <p style={errorStyle}>{errors.expiry}</p>}
        </div>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>CVC/CVV</label>
          <input
            id="card-cvv"
            type="password"
            placeholder="CVC"
            value={cvv}
            maxLength={4}
            onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
            inputMode="numeric"
            style={inputStyle}
          />
          {errors.cvv && <p style={errorStyle}>{errors.cvv}</p>}
        </div>
      </div>

      <button
        id="complete-payment-btn"
        type="submit"
        disabled={isLoading}
        className="btn-primary"
      >
        {isLoading ? 'Processing...' : `Complete Payment  ₹${total}`}
      </button>
    </form>
  );
}
