import { useEffect } from 'react';
import { getImageUrl, getBackdropUrl } from '../services/tmdb';

export default function MovieDetailsModal({ movie, onClose }) {
  useEffect(() => {
    const handleEscape = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!movie) return null;

  const title = movie.title || movie.name;
  const backdrop = getBackdropUrl(movie.backdrop_path);
  const poster = getImageUrl(movie.poster_path, 'w342');

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl glass-card shadow-2xl animate-slide-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center text-white transition-colors"
          aria-label="Close"
        >
          ✕
        </button>

        <div className="relative h-48 md:h-64 min-h-[12rem]">
          {backdrop && (
            <img
              src={backdrop}
              alt=""
              className="absolute inset-0 w-full h-full object-cover rounded-t-xl"
            />
          )}
          <div className="absolute inset-0 bg-hero-gradient rounded-t-xl" />
          <div className="absolute bottom-4 left-4 right-4 md:left-6 md:right-6 flex gap-4 items-end">
            {poster && (
              <img
                src={poster}
                alt={title}
                className="hidden md:block w-24 rounded-lg shadow-lg flex-shrink-0"
              />
            )}
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white">{title}</h2>
              {movie.release_date && (
                <p className="text-gray-300 text-sm mt-1">{movie.release_date.slice(0, 4)}</p>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8">
          {movie.vote_average != null && (
            <p className="text-yellow-400 font-medium mb-2">★ {movie.vote_average.toFixed(1)} / 10</p>
          )}
          {movie.overview ? (
            <p className="text-gray-300 leading-relaxed">{movie.overview}</p>
          ) : (
            <p className="text-gray-500">No overview available.</p>
          )}
        </div>
      </div>
    </div>
  );
}
