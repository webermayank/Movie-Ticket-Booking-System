import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Movie, Theatre, Show, Booking } from '../../types';
import { CONVENIENCE_FEE } from '../../constants';

interface BookingState {
  selectedMovie: Movie | null;
  selectedTheatre: Theatre | null;
  selectedDate: string | null;
  selectedFormat: '2D' | '3D' | null;
  selectedShow: Show | null;
  selectedSeats: string[];
  pricePerSeat: number;
  convenienceFee: number;
  ticketSubtotal: number;
  total: number;
  reservationId: string | null;
  confirmedBooking: Booking | null;
  transactionId: string | null;
}

const initialState: BookingState = {
  selectedMovie: null,
  selectedTheatre: null,
  selectedDate: null,
  selectedFormat: null,
  selectedShow: null,
  selectedSeats: [],
  pricePerSeat: 0,
  convenienceFee: CONVENIENCE_FEE,
  ticketSubtotal: 0,
  total: 0,
  reservationId: null,
  confirmedBooking: null,
  transactionId: null,
};

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    selectMovie(state, action: PayloadAction<Movie>) {
      state.selectedMovie = action.payload;
      // Reset downstream selections
      state.selectedTheatre = null;
      state.selectedDate = null;
      state.selectedFormat = null;
      state.selectedShow = null;
      state.selectedSeats = [];
      state.pricePerSeat = 0;
      state.ticketSubtotal = 0;
      state.total = 0;
    },
    selectTheatre(state, action: PayloadAction<Theatre>) {
      state.selectedTheatre = action.payload;
    },
    selectDate(state, action: PayloadAction<string>) {
      state.selectedDate = action.payload;
      state.selectedShow = null;
      state.selectedSeats = [];
      state.ticketSubtotal = 0;
      state.total = 0;
    },
    selectFormat(state, action: PayloadAction<'2D' | '3D'>) {
      state.selectedFormat = action.payload;
      state.selectedShow = null;
      state.selectedSeats = [];
    },
    selectShow(state, action: PayloadAction<Show>) {
      state.selectedShow = action.payload;
      state.pricePerSeat = action.payload.pricePerSeat;
      state.selectedSeats = [];
      state.ticketSubtotal = 0;
      state.total = 0;
    },
    toggleSeat(state, action: PayloadAction<string>) {
      const seatId = action.payload;
      const idx = state.selectedSeats.indexOf(seatId);
      if (idx >= 0) {
        state.selectedSeats.splice(idx, 1);
      } else {
        state.selectedSeats.push(seatId);
      }
      state.ticketSubtotal = state.selectedSeats.length * state.pricePerSeat;
      state.total = state.ticketSubtotal + state.convenienceFee;
    },
    clearSeats(state) {
      state.selectedSeats = [];
      state.ticketSubtotal = 0;
      state.total = 0;
    },
    setReservationId(state, action: PayloadAction<string>) {
      state.reservationId = action.payload;
    },
    setConfirmedBooking(state, action: PayloadAction<{ booking: Booking; transactionId: string }>) {
      state.confirmedBooking = action.payload.booking;
      state.transactionId = action.payload.transactionId;
    },
    clearBooking(state) {
      return { ...initialState };
    },
  },
});

export const {
  selectMovie, selectTheatre, selectDate, selectFormat, selectShow,
  toggleSeat, clearSeats, setReservationId, setConfirmedBooking, clearBooking,
} = bookingSlice.actions;
export default bookingSlice.reducer;
