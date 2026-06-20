import mongoose, { Document, Schema } from 'mongoose';

export type PaymentStatus = 'pending' | 'success' | 'failed';

export interface IPayment extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  booking?: mongoose.Types.ObjectId;
  amount: number;
  status: PaymentStatus;
  cardLast4: string;
  cardHolder: string;
  transactionId: string;
  method: 'card' | 'wallet';
  processedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    booking: { type: Schema.Types.ObjectId, ref: 'Booking' },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
    cardLast4: { type: String, required: true },
    cardHolder: { type: String, required: true },
    transactionId: { type: String, required: true, unique: true },
    method: { type: String, enum: ['card', 'wallet'], default: 'card' },
    processedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model<IPayment>('Payment', paymentSchema);
