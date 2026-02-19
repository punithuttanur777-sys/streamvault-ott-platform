import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import HeroBanner from '../components/HeroBanner';
import HeroSkeleton from '../components/HeroSkeleton';
import MovieRow from '../components/MovieRow';
import { useAuth } from '../context/AuthContext';
import { devApi } from '../services/api';
import {
  getTrending,
  getPopularMovies,
  getTopRatedMovies,
  getNowPlayingMovies,
  getUpcomingMovies,
  getDiscoverMovies,
} from '../services/tmdb';

export default function MovieHome() {
  const { section } = useParams();
  const { token } = useAuth();
  const [heroMovie, setHeroMovie] = useState(null);
  const [trending, setTrending] = useState([]);
  const [popular, setPopular] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [nowPlaying, setNowPlaying] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [promoting, setPromoting] = useState(false);
  const [promoteError, setPromoteError] = useState('');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchAll() {
      setLoading(true);
      try {
        const [
          trendingRes,
          popularRes,
          topRatedRes,
          nowPlayingRes,
          upcomingRes,
          sportsRes,
        ] = await Promise.allSettled([
          getTrending('movie', 'week'),
          getPopularMovies(1),
          getTopRatedMovies(1),
          getNowPlayingMovies(1),
          getUpcomingMovies(1),
          getDiscoverMovies({ with_keywords: '18005', sort_by: 'popularity.desc' }),
        ]);

        if (cancelled) return;

        setTrending(trendingRes.status === 'fulfilled' ? trendingRes.value?.results ?? [] : []);
        setPopular(popularRes.status === 'fulfilled' ? popularRes.value?.results ?? [] : []);
        setTopRated(topRatedRes.status === 'fulfilled' ? topRatedRes.value?.results ?? [] : []);
        const nowList = nowPlayingRes.status === 'fulfilled' ? nowPlayingRes.value?.results ?? [] : [];
        setNowPlaying(nowList);
        setUpcoming(upcomingRes.status === 'fulfilled' ? upcomingRes.value?.results ?? [] : []);
        setSports(sportsRes.status === 'fulfilled' ? sportsRes.value?.results ?? [] : []);

        const trendingList = trendingRes.status === 'fulfilled' ? trendingRes.value?.results ?? [] : [];
        const popularList = popularRes.status === 'fulfilled' ? popularRes.value?.results ?? [] : [];
        const featured = trendingList[0] || popularList[0] || nowList[0];
        setHeroMovie(featured ?? null);
      } catch (e) {
        console.error('Failed to fetch movies:', e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchAll();
    return () => { cancelled = true; };
  }, []);

  const isList = section === 'list';
  const isSports = section === 'sports';
  const isNew = section === 'new';
  const isPopular = section === 'popular';
  const isDevelopment = import.meta.env.DEV;

  const makeMeAdmin = async () => {
    if (!token || promoting) return;
    setPromoting(true);
    setPromoteError('');
    try {
      await devApi.makeMeAdmin(token);
      window.location.reload();
    } catch (e) {
      setPromoteError(e.message || 'Failed to promote current user.');
    } finally {
      setPromoting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-black">
      <Navbar scrolled={scrolled} />

      <main className="pt-0">
        {isDevelopment && (
          <div className="pt-20 px-4 md:px-8">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center gap-3">
              <button
                type="button"
                onClick={makeMeAdmin}
                disabled={promoting}
                className="px-4 py-2 rounded-lg bg-brand-red hover:bg-brand-redDark disabled:opacity-50 text-sm font-medium w-fit"
              >
                {promoting ? 'Promoting...' : 'Make Me Admin (Dev)'}
              </button>
              {promoteError && <p className="text-sm text-red-300">{promoteError}</p>}
            </div>
          </div>
        )}
        {loading ? (
          <HeroSkeleton />
        ) : (
          <HeroBanner movie={heroMovie} />
        )}

        <div className="relative -mt-24 md:-mt-32 z-10">
          {isList ? (
            <section className="px-4 md:px-8 pt-8 pb-12">
              <h2 className="text-lg md:text-xl font-semibold mb-4">My List</h2>
              <p className="text-gray-400 text-sm mb-6">
                Movies and shows you add to your list will appear here.
              </p>
              <div className="rounded-lg border border-white/10 bg-white/5 p-8 text-center text-gray-400">
                Your list is empty. Browse and add titles you want to watch later.
              </div>
            </section>
          ) : (
            <>
              {(!section || section === 'home') && (
                <>
                  <MovieRow title="Trending Now" movies={trending} loading={loading} />
                  <MovieRow title="Popular" movies={popular} loading={loading} />
                  <MovieRow title="Top Rated" movies={topRated} loading={loading} />
                  <MovieRow title="Now Playing" movies={nowPlaying} loading={loading} />
                </>
              )}
              {isNew && (
                <>
                  <MovieRow title="Now in Theatres" movies={nowPlaying} loading={loading} />
                  <MovieRow title="Coming Soon" movies={upcoming} loading={loading} />
                </>
              )}
              {isPopular && (
                <>
                  <MovieRow title="Trending Now" movies={trending} loading={loading} />
                  <MovieRow title="Popular" movies={popular} loading={loading} />
                  <MovieRow title="Top Rated" movies={topRated} loading={loading} />
                </>
              )}
              {isSports && (
                <MovieRow title="Sports" movies={sports} loading={loading} />
              )}
            </>
          )}
        </div>

        <div className="h-12" />
      </main>
    </div>
  );
}
