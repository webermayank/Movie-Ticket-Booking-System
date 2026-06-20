import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { movieApi, theatreApi } from '../api';
import type { Movie, Theatre } from '../types';
import MovieCard from '../components/MovieCard';
import TheatreCard from '../components/TheatreCard';
import BottomNav from '../components/BottomNav';
import { useDispatch } from 'react-redux';
import { selectMovie } from '../store/slices/bookingSlice';

type MovieTab = 'now_showing' | 'coming_soon';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<MovieTab>('now_showing');
  const [nowShowing, setNowShowing] = useState<Movie[]>([]);
  const [comingSoon, setComingSoon] = useState<Movie[]>([]);
  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [heroMovie, setHeroMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [nowRes, soonRes, theatreRes] = await Promise.all([
          movieApi.list('now_showing'),
          movieApi.list('coming_soon'),
          theatreApi.list(),
        ]);
        setNowShowing(nowRes.data.data);
        setComingSoon(soonRes.data.data);
        setTheatres(theatreRes.data.data);
        if (nowRes.data.data.length > 0) setHeroMovie(nowRes.data.data[0]);
      } catch {
        // silently fail, show empty states
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const displayedMovies = activeTab === 'now_showing' ? nowShowing : comingSoon;

  const handleHeroClick = () => {
    if (heroMovie) {
      dispatch(selectMovie(heroMovie));
      navigate(`/movie/${heroMovie._id}`);
    }
  };

  return (
    <div style={{ backgroundColor: '#F5F5FA', minHeight: '100vh', paddingBottom: '80px' }}>
      {/* Hero Banner */}
      <div style={{ position: 'relative', cursor: 'pointer' }} onClick={handleHeroClick}>
        {heroMovie ? (
          <img
            src={heroMovie.bannerUrl || heroMovie.posterUrl}
            alt={heroMovie.title}
            style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block' }}
            onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/390/220'; }}
          />
        ) : (
          <div style={{ width: '100%', height: '220px', backgroundColor: '#1C1C2E' }} />
        )}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.5))',
        }} />
        {/* Search icon */}
        <div style={{
          position: 'absolute',
          top: '14px',
          right: '14px',
          width: '36px',
          height: '36px',
          backgroundColor: 'rgba(255,255,255,0.2)',
          backdropFilter: 'blur(4px)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
        }}>
          <Search size={18} color="white" />
        </div>
        {/* Hero title */}
        {heroMovie && (
          <div style={{ position: 'absolute', bottom: '14px', left: '14px' }}>
            <img
              src={heroMovie.posterUrl}
              alt={heroMovie.title}
              style={{ height: '40px', objectFit: 'contain' }}
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          </div>
        )}
      </div>

      {/* Movies Section */}
      <div style={{ padding: '16px 16px 0' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            {(['now_showing', 'coming_soon'] as MovieTab[]).map((t) => (
              <button
                key={t}
                id={`movie-tab-${t}`}
                onClick={() => setActiveTab(t)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: activeTab === t ? '#5B4CFF' : '#9CA3AF',
                  borderBottom: activeTab === t ? '2px solid #5B4CFF' : '2px solid transparent',
                  paddingBottom: '4px',
                  transition: 'all 0.2s',
                }}
              >
                {t === 'now_showing' ? 'Now Showing' : 'Coming Soon'}
              </button>
            ))}
          </div>
          <button style={{ background: 'none', border: 'none', fontSize: '12px', color: '#5B4CFF', cursor: 'pointer' }}>
            View All
          </button>
        </div>

        {/* Movie list */}
        {loading ? (
          <div style={{ display: 'flex', gap: '12px', overflowX: 'hidden' }}>
            {[1, 2, 3].map((i) => (
              <div key={i} style={{ width: '120px', height: '200px', backgroundColor: '#E5E7EB', borderRadius: '8px', flexShrink: 0, animation: 'pulse 1.5s infinite' }} />
            ))}
          </div>
        ) : displayedMovies.length > 0 ? (
          <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }} className="scrollbar-hide">
            {displayedMovies.map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </div>
        ) : (
          <p style={{ color: '#9CA3AF', fontSize: '13px', textAlign: 'center', padding: '20px 0' }}>
            No movies available
          </p>
        )}
      </div>

      {/* Theatres Section */}
      <div style={{ padding: '20px 16px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#1A1A2E' }}>Movie Theatres</h2>
          <button style={{ background: 'none', border: 'none', fontSize: '12px', color: '#5B4CFF', cursor: 'pointer' }}>
            View All
          </button>
        </div>

        {loading ? (
          <div>
            {[1, 2, 3].map((i) => (
              <div key={i} style={{ height: '72px', backgroundColor: '#E5E7EB', borderRadius: '12px', marginBottom: '10px' }} />
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {theatres.slice(0, 4).map((theatre) => (
              <TheatreCard key={theatre._id} theatre={theatre} />
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
