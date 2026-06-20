import { Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { selectMovie } from '../store/slices/bookingSlice';
import type { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
}

export default function MovieCard({ movie }: MovieCardProps) {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleClick = () => {
    dispatch(selectMovie(movie));
    navigate(`/movie/${movie._id}`);
  };

  return (
    <button
      id={`movie-card-${movie._id}`}
      onClick={handleClick}
      style={{
        background: 'none',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
        textAlign: 'left',
        flexShrink: 0,
        width: '120px',
      }}
    >
      {/* Poster */}
      <div style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden', marginBottom: '6px' }}>
        <img
          src={movie.posterUrl}
          alt={movie.title}
          style={{ width: '120px', height: '160px', objectFit: 'cover', display: 'block' }}
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${movie._id}/120/160`;
          }}
        />
        {/* Rating badge */}
        <div style={{
          position: 'absolute',
          bottom: '6px',
          left: '6px',
          backgroundColor: 'rgba(0,0,0,0.7)',
          borderRadius: '4px',
          padding: '2px 6px',
          display: 'flex',
          alignItems: 'center',
          gap: '3px',
        }}>
          <Star size={10} fill="#FFD700" color="#FFD700" />
          <span style={{ color: 'white', fontSize: '10px', fontWeight: 600 }}>{movie.starRating.toFixed(1)}</span>
        </div>
      </div>

      {/* Info */}
      <p style={{ fontSize: '12px', fontWeight: 600, color: '#1A1A2E', marginBottom: '2px', lineHeight: 1.3 }}>
        {movie.title}
      </p>
      <p style={{ fontSize: '10px', color: '#6B7280', lineHeight: 1.3 }}>
        {movie.genre.slice(0, 2).join(', ')}
      </p>
    </button>
  );
}
