import mongoose, { Document, Schema } from 'mongoose';

export type BookingStatus = 'active' | 'cancelled' | 'completed';

export interface IBooking extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  show: mongoose.Types.ObjectId;
  seats: string[];
  ticketSubtotal: number;
  convenienceFee: number;
  totalAmount: number;
  status: BookingStatus;
  transactionId: string;
  paymentId: mongoose.Types.ObjectId;
  bookedAt: Date;
  cancelledAt?: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    show: { type: Schema.Types.ObjectId, ref: 'Show', required: true },
    seats: [{ type: String, required: true }],
    ticketSubtotal: { type: Number, required: true },
    convenienceFee: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    status: { type: String, enum: ['active', 'cancelled', 'completed'], default: 'active' },
    transactionId: { type: String, required: true, unique: true },
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment' },
    bookedAt: { type: Date, default: Date.now },
    cancelledAt: { type: Date },
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1, status: 1 });

export default mongoose.model<IBooking>('Booking', bookingSchema);
