import mongoose, { Document, Schema } from 'mongoose';

export interface IScreen {
  screenNo: number;
  totalSeats: number;
}

export interface ITheatre extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  location: string;
  logo: string;
  screens: IScreen[];
  basePrice: {
    '2D': number;
    '3D': number;
  };
  amenities: string[];
}

const screenSchema = new Schema<IScreen>({
  screenNo: Number,
  totalSeats: { type: Number, default: 156 },
}, { _id: false });

const theatreSchema = new Schema<ITheatre>(
  {
    name: { type: String, required: true },
    location: { type: String, required: true },
    logo: { type: String, default: '' },
    screens: [screenSchema],
    basePrice: {
      '2D': { type: Number, default: 250 },
      '3D': { type: Number, default: 350 },
    },
    amenities: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model<ITheatre>('Theatre', theatreSchema);
