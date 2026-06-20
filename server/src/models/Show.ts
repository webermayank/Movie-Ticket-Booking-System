import mongoose, { Document, Schema } from 'mongoose';

export interface IShow extends Document {
  _id: mongoose.Types.ObjectId;
  movie: mongoose.Types.ObjectId;
  theatre: mongoose.Types.ObjectId;
  screenNo: number;
  format: '2D' | '3D';
  date: string; // 'YYYY-MM-DD'
  time: string; // 'HH:MM AM/PM'
  pricePerSeat: number;
  occupiedSeats: string[]; // e.g. ['A1', 'B3']
  totalSeats: number;
  createdAt: Date;
}

const showSchema = new Schema<IShow>(
  {
    movie: { type: Schema.Types.ObjectId, ref: 'Movie', required: true },
    theatre: { type: Schema.Types.ObjectId, ref: 'Theatre', required: true },
    screenNo: { type: Number, required: true },
    format: { type: String, enum: ['2D', '3D'], required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    pricePerSeat: { type: Number, required: true },
    occupiedSeats: [{ type: String }],
    totalSeats: { type: Number, default: 156 },
  },
  { timestamps: true }
);

showSchema.index({ movie: 1, date: 1, theatre: 1 });

export default mongoose.model<IShow>('Show', showSchema);
