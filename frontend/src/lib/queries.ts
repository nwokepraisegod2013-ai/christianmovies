import type { Movie, Category, LiveStream } from '@/types';

const API = process.env.NEXT_PUBLIC_API_URL || 'https://api.christianmovies.com';

async function fetchAPI<T>(path: string, params?: Record<string, string | number | boolean>): Promise<T> {
  const url = new URL(`${API}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));
  }
  const res = await fetch(url.toString(), {
    next: { revalidate: 300 },
    headers: { 'X-Client': 'web-ssr', 'X-App-Version': '1.0.0' },
  });
  if (!res.ok) return [] as unknown as T;
  const json = await res.json();
  return json.data ?? json;
}

export const getFeaturedMovies  = () => fetchAPI<Movie[]>('/movies/featured');
export const getTrendingMovies  = () => fetchAPI<Movie[]>('/movies/trending');
export const getNewReleases     = () => fetchAPI<Movie[]>('/movies/new-releases');
export const getTop10Movies     = () => fetchAPI<Movie[]>('/movies/top10');
export const getAfricanChristianMovies = () => fetchAPI<Movie[]>('/movies/browse', { region: 'africa', limit: 12 });
export const getLiveStreams      = () => fetchAPI<LiveStream[]>('/live');
export const getCategories       = () => fetchAPI<Category[]>('/categories');

export const getMovieBySlug = (slug: string) => fetchAPI<Movie>(`/movies/${slug}`);
export const getSeriesBySlug = (slug: string) => fetchAPI<import('@/types').Series>(`/series/${slug}`);
