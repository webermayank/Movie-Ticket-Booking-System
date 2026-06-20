import api from './axios';
import type { Movie, Theatre, Show, SeatInfo, Booking, User, ApiResponse } from '../types';

// Auth
export const authApi = {
  signup: (data: { name: string; email: string; password: string }) =>
    api.post<ApiResponse<{ token: string; user: User }>>('/auth/signup', data),
  login: (data: { email: string; password: string }) =>
    api.post<ApiResponse<{ token: string; user: User }>>('/auth/login', data),
  demoLogin: () =>
    api.post<ApiResponse<{ token: string; user: User }>>('/auth/demo-login'),
  getMe: () =>
    api.get<ApiResponse<User>>('/auth/me'),
};

// Movies
export const movieApi = {
  list: (type?: 'now_showing' | 'coming_soon') =>
    api.get<ApiResponse<Movie[]>>('/movies', { params: type ? { type } : {} }),
  getById: (id: string) =>
    api.get<ApiResponse<Movie>>(`/movies/${id}`),
};

// Theatres
export const theatreApi = {
  list: () => api.get<ApiResponse<Theatre[]>>('/theatres'),
};

// Shows
export const showApi = {
  list: (params: { movieId?: string; date?: string; theatreId?: string }) =>
    api.get<ApiResponse<Show[]>>('/shows', { params }),
  byTheatre: (theatreId: string, params: { movieId?: string; date?: string }) =>
    api.get<ApiResponse<Record<number, Show[]>>>(`/shows/theatre/${theatreId}`, { params }),
};

// Seats
export const seatApi = {
  getSeatMap: (showId: string) =>
    api.get<ApiResponse<{ showId: string; seatMap: SeatInfo[]; pricePerSeat: number }>>(`/seats/${showId}`),
  reserve: (data: { showId: string; seats: string[] }) =>
    api.post<ApiResponse<{ reserved: string[]; expiresIn: number }>>('/seats/reserve', data),
  release: (data: { showId: string; seats: string[] }) =>
    api.delete<ApiResponse<null>>('/seats/release', { data }),
};

// Payment
export const paymentApi = {
  process: (data: {
    showId: string;
    seats: string[];
    cardNumber: string;
    cardHolder: string;
    expiry: string;
    method: string;
  }) =>
    api.post<ApiResponse<{ booking: Booking; transactionId: string; status: string }>>('/payment/process', data),
};

// Bookings
export const bookingApi = {
  myBookings: () => api.get<ApiResponse<Booking[]>>('/bookings/my'),
  cancel: (id: string) => api.delete<ApiResponse<null>>(`/bookings/${id}/cancel`),
};
