export interface CastMember {
  name: string;
  role: string;
  character: string;
  photo: string;
}

export interface Movie {
  _id: string;
  title: string;
  genre: string[];
  duration: number;
  rating: string;
  starRating: number;
  description: string;
  posterUrl: string;
  bannerUrl: string;
  formats: ('2D' | '3D')[];
  cast: CastMember[];
  language: string;
  releaseDate: string;
  isNowShowing: boolean;
}

export interface Screen {
  screenNo: number;
  totalSeats: number;
}

export interface Theatre {
  _id: string;
  name: string;
  location: string;
  logo: string;
  screens: Screen[];
  basePrice: { '2D': number; '3D': number };
  amenities: string[];
}

export interface Show {
  _id: string;
  movie: Movie | string;
  theatre: Theatre | string;
  screenNo: number;
  format: '2D' | '3D';
  date: string;
  time: string;
  pricePerSeat: number;
  occupiedSeats: string[];
  totalSeats: number;
}

export interface SeatInfo {
  id: string;
  row: string;
  col: number;
  status: 'available' | 'occupied' | 'locked';
}

export interface Booking {
  _id: string;
  user: string;
  show: Show;
  seats: string[];
  ticketSubtotal: number;
  convenienceFee: number;
  totalAmount: number;
  status: 'active' | 'cancelled' | 'completed';
  transactionId: string;
  bookedAt: string;
  cancelledAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
