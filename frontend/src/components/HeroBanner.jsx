import { Link } from 'react-router-dom';
import { getBackdropUrl } from '../services/tmdb';

export default function HeroBanner({ movie }) {
  if (!movie) return null;

  const backdrop = getBackdropUrl(movie.backdrop_path);
  const title = movie.title || movie.name;

  return (
    <div className="relative h-[56vw] min-h-[320px] max-h-[90vh] w-full">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: backdrop
            ? `url(${backdrop})`
            : 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-black via-brand-black/80 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-black via-transparent to-transparent" />

      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 flex flex-col justify-end">
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white drop-shadow-lg max-w-2xl">
          {title}
        </h1>
        {movie.overview && (
          <p className="mt-3 md:mt-4 text-sm md:text-lg text-gray-300 max-w-xl line-clamp-3">
            {movie.overview}
          </p>
        )}
        <div className="mt-4 md:mt-6 flex gap-3">
          <Link
            to={`/movie/${movie.id}`}
            className="px-5 py-2.5 rounded-md bg-white text-brand-black font-semibold hover:bg-gray-200 transition-colors flex items-center gap-2"
          >
            <span>More Info</span>
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}
