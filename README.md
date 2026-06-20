# 🎬 MovieTix — Movie Ticket Reservation App

A production-quality full-stack movie ticket booking web application built for the **Creative Upaay Hiring Assignment**.

## 📱 Screenshots

> _Add screenshots here after running the app_

## 🧠 Approach & Architecture

The application is built using a modern **MERN stack** (MongoDB, Express, React, Node.js) configured with **TypeScript** across both the frontend and backend for robust type safety.

My primary architectural goals were:
1. **Concurrency Control:** Ensuring two users can never double-book a seat. This is handled via a **Redis distributed lock** that temporarily reserves a seat for 10 minutes during the checkout phase.
2. **ACID Compliance:** Using **MongoDB Transactions** to ensure that Payment creation, Booking creation, and Seat allocation happen atomically. If any step fails, everything rolls back.
3. **UI Fidelity:** Creating a strict mobile-first UI (max-width: 390px) that matches the provided Figma designs pixel-perfectly, utilizing Tailwind CSS for custom utility-first styling.

```text
movieTicket/
├── client/     React + Vite + TypeScript + Tailwind CSS + Redux Toolkit
└── server/     Node.js + Express + TypeScript + MongoDB + Redis
```

**Mobile-first design**: Max width 390px, centered on desktop. Matches the provided Figma design exactly.

---

## 📁 Frontend Structure (`client/src/`)

```
api/            Axios instance + typed API functions
components/     Reusable: BottomNav, MovieCard, TheatreCard, DateSelector,
                SeatGrid, PriceSummary, TicketCard, PaymentForm,
                ProtectedRoute, BookingHeader
constants/      MAX_SEATS, CONVENIENCE_FEE, SEAT_ROWS, demo credentials
pages/          Home, MovieDetail, Schedule, Showtime, SeatSelection,
                BookingSummary, Checkout, PaymentSuccess, PaymentFailed,
                MyBookings, Profile, Login
store/
  slices/       authSlice, bookingSlice
  index.ts      Redux store + redux-persist config
types/          TypeScript interfaces for all entities
```

## 📁 Backend Structure (`server/src/`)

```
config/         db.ts (MongoDB), redis.ts (Redis + Map fallback), constants.ts
controllers/    auth, movie, theatre, show, seat, payment, booking
middleware/     auth.ts (JWT), errorHandler.ts
models/         User, Movie, Theatre, Show, Booking, Payment
routes/         auth, movie, theatre, show, seat, payment, booking
seed/           seed.ts — 8 movies, 4 theatres, 7-day shows, demo user
utils/          jwt.ts, apiResponse.ts, transactionId.ts
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB (local: `mongod` or MongoDB Atlas)
- Redis (local: `redis-server` or Docker: `docker run -d -p 6379:6379 redis`)

### 1. Clone & Install

```bash
# Clone the repo
git clone <repo-url>
cd movieTicket

# Install server deps
cd server && npm install

# Install client deps
cd ../client && npm install
```

### 2. Configure Environment Variables

**Server** (`server/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/movieticket
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=
REDIS_ENABLED=true
CLIENT_URL=http://localhost:5173
NODE_ENV=development
DEMO_EMAIL=demo@movieapp.com
DEMO_PASSWORD=Demo@123
```

**Client** (`client/.env`):
```env
VITE_API_URL=http://localhost:5000/api
```

> ⚠️ Copy `.env.example` to `.env` in both directories and fill in your values.

### 3. Seed the Database

```bash
cd server
npm run seed
```

This creates:
- 4 now-showing movies + 4 coming-soon movies
- 4 theatres with 2 screens each
- Showtimes for the next 7 days
- Demo user: `demo@movieapp.com` / `Demo@123`

### 4. Run the App

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

Open http://localhost:5173

---

## 🗃️ State Management Logic

State management is handled entirely via **Redux Toolkit** combined with **Redux Persist**.

### 1. Booking State (Persisted)
The entire booking funnel (selecting a movie → theatre → date → time → seats) spans multiple pages. By using `redux-persist`, the `bookingSlice` is saved to the browser's `localStorage`. 
**Why?** If a user accidentally refreshes the page during seat selection or checkout, they do not lose their progress or selected seats.

```typescript
// Persisted State
booking: {
  selectedMovie, selectedTheatre, selectedDate, selectedFormat,
  selectedShow, selectedSeats, pricePerSeat, convenienceFee,
  ticketSubtotal, total, reservationId, confirmedBooking, transactionId
}
```

### 2. Auth State (Not Persisted)
User authentication tokens and profiles are stored in the `authSlice` but are *not* persisted to `localStorage` via Redux for security reasons (though standard JWT practices apply).

```typescript
// Volatile State
auth: { user, token, isAuthenticated }
```

---

## 🔗 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | — | Register |
| POST | `/api/auth/login` | — | Login → JWT |
| POST | `/api/auth/demo-login` | — | Demo login |
| GET | `/api/auth/me` | ✓ | Current user |
| GET | `/api/movies` | — | `?type=now_showing\|coming_soon` |
| GET | `/api/movies/:id` | — | Movie detail + cast |
| GET | `/api/theatres` | — | All theatres |
| GET | `/api/shows` | — | `?movieId&date&theatreId` |
| GET | `/api/shows/theatre/:id` | — | Shows grouped by screen |
| GET | `/api/seats/:showId` | — | Full seat map |
| POST | `/api/seats/reserve` | ✓ | Redis lock seats (10 min) |
| DELETE | `/api/seats/release` | ✓ | Release lock |
| POST | `/api/payment/process` | ✓ | Simulated payment + booking |
| GET | `/api/bookings/my` | ✓ | User's bookings |
| DELETE | `/api/bookings/:id/cancel` | ✓ | Cancel + seat release |

---

---

## 🔒 Seat Locking (Concurrency Control)

Uses Redis distributed locks:

1. **Lock key**: `lock:show:{showId}:seat:{seatId}`
2. **TTL**: 10 minutes
3. **Atomic acquisition**: Lua script — all seats acquired or none (rollback)
4. **Promotion**: On payment success → seats moved to `Show.occupiedSeats` in MongoDB, locks released
5. **Release**: On failure / cancellation / expiry → locks deleted
6. **Fallback**: When Redis is unavailable, uses an in-process `Map` (single-instance dev use)

---

## ⚡ Transaction Rollback Strategy

`POST /api/payment/process` uses **MongoDB transactions** (requires replica set or Atlas):

```
startTransaction()
  ├── Create Payment document
  ├── Create Booking document  
  └── Push seats to Show.occupiedSeats
commitTransaction()  ← atomic success

If any step fails → abortTransaction() → seats NOT marked occupied
```

Cancellation is also atomic:
```
startTransaction()
  ├── Set Booking.status = 'cancelled'
  └── Pull seats from Show.occupiedSeats
commitTransaction()
→ Release Redis locks
```

> **Note**: MongoDB transactions require a replica set. For local dev with standalone MongoDB, the controller catches transaction errors gracefully. Use MongoDB Atlas (which always uses replica sets) for full transaction support.

---

## 🎭 Demo Credentials

```
Email:    demo@movieapp.com
Password: Demo@123
```

Also available via **"Use Demo Account"** button on the login page.

---

## 💳 Payment Simulation

- Any card number **NOT ending in `0000`** → **Payment succeeds**
- Card ending in `0000` → **Payment fails** (simulated decline)
- Example success: `4111 1111 1111 1234`
- Example failure: `4111 1111 1111 0000`

---

## 🧪 Testing Instructions

### Full Booking Flow
1. Login with demo credentials
2. Click any Now Showing movie
3. Select format → Get Tickets
4. Select a date + theatre
5. Select a time slot
6. Select 1–6 seats
7. View Booking Summary
8. Complete Payment with a valid card
9. Verify success page with QR code
10. Check My Bookings → ticket appears

### Verification Checklist
- [ ] Refresh during seat selection → seats still selected (Redux Persist)
- [ ] Try to select 7 seats → toast error fires
- [ ] Click occupied seat → no response
- [ ] Card ending `0000` → Payment Failed page
- [ ] Cancel booking → seats return to available on next load
- [ ] Two browser tabs → simultaneous seat selection → second gets conflict error

---

## 🌐 Deployment

### Backend (Railway / Render / Heroku)
```bash
# Build
npm run build

# Start
npm start
```
Set all environment variables in your deployment platform.

### Frontend (Vercel / Netlify)
```bash
cd client
npm run build
# dist/ folder is the output
```
Set `VITE_API_URL` to your deployed backend URL.

---

## 📝 Assumptions Made

1. Currency is **Indian Rupees (₹)**
2. Seat grid: rows A–M (13 rows) × columns 1–12 = 156 seats/screen
3. Booking fee of ₹20 per booking (flat, matches Figma)
4. "Coming Soon" movies show a "Coming Soon" message when Get Tickets is clicked
5. QR code is generated client-side from the transaction ID
6. MongoDB transactions work on Atlas; fallback gracefully handles standalone MongoDB
7. Redis fallback (in-process Map) used automatically if Redis is unreachable
