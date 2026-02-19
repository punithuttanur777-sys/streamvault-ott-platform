import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getMovieDetails, getBackdropUrl, getImageUrl } from '../services/tmdb';

export default function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchMovie() {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const data = await getMovieDetails(id);
        if (!cancelled) setMovie(data);
      } catch (e) {
        if (!cancelled) setError(e.message || 'Failed to load movie');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchMovie();
    return () => { cancelled = true; };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-black">
        <Navbar scrolled={true} />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-12 h-12 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-brand-black">
        <Navbar scrolled={true} />
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-6">
          <p className="text-red-400 mb-4">{error || 'Movie not found'}</p>
          <button
            onClick={() => navigate('/browse')}
            className="px-4 py-2 rounded-lg bg-brand-red hover:bg-brand-redDark transition-colors"
          >
            Back to Browse
          </button>
        </div>
      </div>
    );
  }

  const backdrop = getBackdropUrl(movie.backdrop_path);
  const poster = getImageUrl(movie.poster_path, 'w342');
  const cast = movie.credits?.cast?.slice(0, 12) ?? [];
  const director = movie.credits?.crew?.find((c) => c.job === 'Director');
  const trailer = movie.videos?.results?.find(
    (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')
  );

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar scrolled={true} />

      {/* Hero */}
      <div className="relative pt-14">
        <div
          className="absolute inset-0 h-[70vh] min-h-[400px] bg-cover bg-center"
          style={{
            backgroundImage: backdrop
              ? `url(${backdrop})`
              : 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-brand-black/70 to-brand-black" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-black via-brand-black/80 to-transparent" />

        <div className="relative z-10 flex flex-col md:flex-row gap-8 px-4 md:px-12 py-12 max-w-7xl mx-auto">
          {poster && (
            <div className="flex-shrink-0 w-48 md:w-64 rounded-xl overflow-hidden shadow-2xl">
              <img src={poster} alt={movie.title} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">
              {movie.title}
            </h1>
            {movie.tagline && (
              <p className="mt-2 text-lg text-gray-400 italic">&ldquo;{movie.tagline}&rdquo;</p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {movie.genres?.map((g) => (
                <span
                  key={g.id}
                  className="px-3 py-1 rounded-full text-sm bg-white/10 text-gray-300"
                >
                  {g.name}
                </span>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-400">
              {movie.release_date && (
                <span>{new Date(movie.release_date).getFullYear()}</span>
              )}
              {movie.runtime && <span>{movie.runtime} min</span>}
              {movie.vote_average != null && (
                <span className="text-yellow-400">★ {movie.vote_average.toFixed(1)}</span>
              )}
            </div>
            {director && (
              <p className="mt-2 text-gray-400">
                <span className="text-gray-500">Director:</span> {director.name}
              </p>
            )}
            {movie.overview && (
              <p className="mt-6 text-gray-300 leading-relaxed max-w-2xl">{movie.overview}</p>
            )}
            {trailer && (
              <a
                href={`https://www.youtube.com/watch?v=${trailer.key}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-lg bg-brand-red text-white font-semibold hover:bg-brand-redDark transition-colors"
              >
                Watch Trailer
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Cast */}
      {cast.length > 0 && (
        <section className="px-4 md:px-12 py-10 max-w-7xl mx-auto">
          <h2 className="text-xl font-semibold mb-4">Cast</h2>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {cast.map((c) => (
              <div key={c.id} className="flex-shrink-0 w-24 text-center">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-brand-gray mb-2">
                  {c.profile_path ? (
                    <img
                      src={getImageUrl(c.profile_path, 'w185')}
                      alt={c.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-500 text-xs">
                      ?
                    </div>
                  )}
                </div>
                <p className="text-sm font-medium truncate">{c.name}</p>
                <p className="text-xs text-gray-500 truncate">{c.character}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="h-12" />
    </div>
  );
}
