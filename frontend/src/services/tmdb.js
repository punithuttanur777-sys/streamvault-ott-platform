/**
 * TMDB API client.
 * Uses Vite env: VITE_TMDB_API_KEY and base URL.
 * All requests go through our backend proxy to avoid exposing API key, or use VITE_ in frontend.
 */
const TMDB_BASE = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p';

export function getImageUrl(path, size = 'w500') {
  if (!path) return null;
  return `${IMAGE_BASE}/${size}${path}`;
}

export function getBackdropUrl(path, size = 'original') {
  if (!path) return null;
  return `${IMAGE_BASE}/${size}${path}`;
}

export async function fetchTmdb(endpoint, params = {}) {
  const apiKey = import.meta.env.VITE_TMDB_API_KEY;
  if (!apiKey) {
    console.warn('VITE_TMDB_API_KEY not set – add it in frontend/.env for movie data');
    return null;
  }
  const search = new URLSearchParams({ api_key: apiKey, ...params });
  const url = `${TMDB_BASE}${endpoint}?${search}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('TMDB request failed');
    return res.json();
  } catch (e) {
    console.warn('TMDB request failed:', e.message);
    return null;
  }
}

export async function getTrending(mediaType = 'movie', timeWindow = 'week') {
  return fetchTmdb(`/trending/${mediaType}/${timeWindow}`);
}

export async function getPopularMovies(page = 1) {
  return fetchTmdb('/movie/popular', { page: String(page) });
}

export async function getTopRatedMovies(page = 1) {
  return fetchTmdb('/movie/top_rated', { page: String(page) });
}

export async function getNowPlayingMovies(page = 1) {
  return fetchTmdb('/movie/now_playing', { page: String(page) });
}

export async function getUpcomingMovies(page = 1) {
  return fetchTmdb('/movie/upcoming', { page: String(page) });
}

export async function getMovieDetails(movieId) {
  return fetchTmdb(`/movie/${movieId}`, {
    append_to_response: 'videos,credits',
  });
}

export async function getDiscoverMovies(params = {}) {
  return fetchTmdb('/discover/movie', {
    page: String(params.page || 1),
    sort_by: params.sort_by || 'popularity.desc',
    ...params,
  });
}
