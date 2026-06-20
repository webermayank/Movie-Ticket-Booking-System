import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { X, Heart, Star } from 'lucide-react';
import { movieApi } from '../api';
import type { Movie } from '../types';
import BottomNav from '../components/BottomNav';
import { useDispatch } from 'react-redux';
import { selectMovie, selectFormat } from '../store/slices/bookingSlice';
import toast from 'react-hot-toast';

export default function MovieDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedFormat, setSelectedFormatLocal] = useState<'2D' | '3D'>('2D');
  const [wishlist, setWishlist] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!id) return;
    movieApi.getById(id)
      .then((res) => {
        setMovie(res.data.data);
        dispatch(selectMovie(res.data.data));
        if (res.data.data.formats.includes('2D')) {
          setSelectedFormatLocal('2D');
          dispatch(selectFormat('2D'));
        }
      })
      .catch(() => toast.error('Failed to load movie'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleGetTickets = () => {
    if (!movie) return;
    if (!movie.isNowShowing) {
      toast('This movie is Coming Soon! Showtimes not yet available.', { icon: '🎬' });
      return;
    }
    dispatch(selectFormat(selectedFormat));
    navigate('/schedule');
  };

  const handleFormatSelect = (fmt: '2D' | '3D') => {
    setSelectedFormatLocal(fmt);
    dispatch(selectFormat(fmt));
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F5FA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#9CA3AF' }}>Loading...</p>
    </div>
  );

  if (!movie) return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F5FA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#EF4444' }}>Movie not found</p>
    </div>
  );

  const releaseDate = new Date(movie.releaseDate).toLocaleDateString('en-US', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <div style={{ backgroundColor: '#F5F5FA', minHeight: '100vh', paddingBottom: '100px' }}>
      {/* Banner */}
      <div style={{ position: 'relative' }}>
        <img
          src={movie.bannerUrl || movie.posterUrl}
          alt={movie.title}
          style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block' }}
          onError={(e) => { (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${movie._id}/390/220`; }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 40%, rgba(245,245,250,0.95) 100%)' }} />

        {/* Close button */}
        <button
          id="close-detail-btn"
          onClick={() => navigate(-1)}
          style={{
            position: 'absolute', top: '14px', left: '14px',
            background: 'rgba(0,0,0,0.4)', border: 'none', borderRadius: '50%',
            width: '32px', height: '32px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <X size={16} color="white" />
        </button>

        {/* Wishlist button */}
        <button
          id="wishlist-btn"
          onClick={() => setWishlist(!wishlist)}
          style={{
            position: 'absolute', top: '14px', right: '14px',
            background: 'rgba(0,0,0,0.4)', border: 'none', borderRadius: '50%',
            width: '32px', height: '32px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Heart size={16} color={wishlist ? '#EF4444' : 'white'} fill={wishlist ? '#EF4444' : 'none'} />
        </button>
      </div>

      {/* Content */}
      <div style={{ padding: '16px' }}>
        {/* Title + rating row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '8px' }}>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#1A1A2E', marginBottom: '4px' }}>{movie.title}</h1>
            <p style={{ fontSize: '13px', color: '#6B7280' }}>{movie.genre.join(', ')}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#1C1C2E', borderRadius: '6px', padding: '4px 10px' }}>
            <span style={{ fontSize: '11px', color: 'white' }}>{movie.rating}</span>
            <Star size={12} fill="#FFD700" color="#FFD700" />
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'white' }}>{movie.starRating}</span>
          </div>
        </div>

        {/* Description */}
        <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.6, marginBottom: '16px' }}>{movie.description}</p>

        {/* Format Available */}
        <div style={{ marginBottom: '16px' }}>
          <p style={{ fontSize: '13px', fontWeight: 600, color: '#1A1A2E', marginBottom: '10px' }}>Format Available</p>
          <div style={{ display: 'flex', gap: '8px' }}>
            {movie.formats.map((fmt) => (
              <button
                key={fmt}
                id={`format-${fmt}`}
                onClick={() => handleFormatSelect(fmt)}
                style={{
                  padding: '6px 20px',
                  borderRadius: '6px',
                  border: `1.5px solid ${selectedFormat === fmt ? '#5B4CFF' : '#E5E7EB'}`,
                  color: selectedFormat === fmt ? '#5B4CFF' : '#6B7280',
                  backgroundColor: selectedFormat === fmt ? '#F0EEFF' : 'white',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        {/* Release Date */}
        <div style={{ marginBottom: '16px' }}>
          <p style={{ fontSize: '13px', fontWeight: 600, color: '#1A1A2E', marginBottom: '4px' }}>Release Date</p>
          <p style={{ fontSize: '13px', color: '#6B7280' }}>{releaseDate}</p>
        </div>

        {/* Cast */}
        {movie.cast.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#1A1A2E', marginBottom: '10px' }}>Cast</p>
            <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '4px' }} className="scrollbar-hide">
              {movie.cast.map((member, i) => (
                <div key={i} style={{ flexShrink: 0, textAlign: 'center', width: '64px' }}>
                  <img
                    src={member.photo}
                    alt={member.name}
                    style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover', marginBottom: '4px' }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=5B4CFF&color=fff&size=52`;
                    }}
                  />
                  <p style={{ fontSize: '10px', fontWeight: 600, color: '#1A1A2E', lineHeight: 1.2 }}>{member.name}</p>
                  <p style={{ fontSize: '9px', color: '#9CA3AF', lineHeight: 1.2 }}>{member.character}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <button id="get-tickets-btn" onClick={handleGetTickets} className="btn-primary">
          {movie.isNowShowing ? 'Get Tickets' : 'Coming Soon'}
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
