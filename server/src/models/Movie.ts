import mongoose, { Document, Schema } from 'mongoose';

export interface ICastMember {
  name: string;
  role: string;
  character: string;
  photo: string;
}

export interface IMovie extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  genre: string[];
  duration: number; // minutes
  rating: string;   // e.g. "PG-13"
  starRating: number; // e.g. 5.1
  description: string;
  posterUrl: string;
  bannerUrl: string;
  formats: ('2D' | '3D')[];
  cast: ICastMember[];
  language: string;
  releaseDate: Date;
  isNowShowing: boolean;
  createdAt: Date;
}

const castSchema = new Schema<ICastMember>({
  name: String,
  role: String,
  character: String,
  photo: String,
}, { _id: false });

const movieSchema = new Schema<IMovie>(
  {
    title: { type: String, required: true },
    genre: [{ type: String }],
    duration: { type: Number, required: true },
    rating: { type: String, default: 'PG-13' },
    starRating: { type: Number, default: 4.5 },
    description: { type: String, required: true },
    posterUrl: { type: String, required: true },
    bannerUrl: { type: String, required: true },
    formats: [{ type: String, enum: ['2D', '3D'] }],
    cast: [castSchema],
    language: { type: String, default: 'English' },
    releaseDate: { type: Date },
    isNowShowing: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model<IMovie>('Movie', movieSchema);
