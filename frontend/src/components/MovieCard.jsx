import { Link } from 'react-router-dom';
import { getImageUrl } from '../services/tmdb';

export default function MovieCard({ movie, size = 'normal' }) {
  const poster = getImageUrl(movie.poster_path, size === 'large' ? 'w342' : 'w500');
  const title = movie.title || movie.name;

  return (
    <Link
      to={`/movie/${movie.id}`}
      className="group block flex-shrink-0 rounded-lg overflow-hidden transition-transform duration-300 hover:scale-105 hover:z-10 focus:outline-none focus:ring-2 focus:ring-brand-red focus:ring-offset-2 focus:ring-offset-brand-black"
    >
      <div
        className={`relative aspect-[2/3] bg-brand-gray ${
          size === 'large' ? 'w-[240px] md:w-[280px]' : 'w-[140px] md:w-[160px]'
        }`}
      >
        {poster ? (
          <img
            src={poster}
            alt={title}
            className="w-full h-full object-cover transition-opacity group-hover:opacity-90"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-500 text-sm">
            No image
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <p className="text-white text-sm font-medium line-clamp-2 drop-shadow-md">{title}</p>
        </div>
      </div>
    </Link>
  );
}
