// Server-side constants — mirror pricing in client/src/constants/pricing.ts
export const CONVENIENCE_FEE = 20; // ₹20 flat booking fee (matches Figma ₹20)
export const MAX_SEATS = 6;
export const SEAT_LOCK_TTL_MS = 10 * 60 * 1000; // 10 minutes

export const SEAT_ROWS = ['A','B','C','D','E','F','G','H','I','J','K','L','M'];
export const SEAT_COLS_COUNT = 12;

export const DEMO_EMAIL = process.env.DEMO_EMAIL || 'demo@movieapp.com';
export const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'Demo@123';

export const LOCK_KEY_PREFIX = 'lock:show';
export const getLockKey = (showId: string, seatId: string) =>
  `${LOCK_KEY_PREFIX}:${showId}:seat:${seatId}`;
