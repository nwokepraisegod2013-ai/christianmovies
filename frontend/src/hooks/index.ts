import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useState, useEffect, useRef, useCallback, useDeferredValue } from 'react';
import { apiClient } from '@/lib/api';
import type {
  Movie, Series, Category, Subscription, Plan,
  WatchProgress, Notification, SearchFilters, ApiResponse,
  PaginationMeta, LiveStream,
} from '@/types';

// ─── Query Keys ───────────────────────────────────────────────────────────────

export const queryKeys = {
  movies: {
    all:        ['movies'] as const,
    featured:   ['movies', 'featured'] as const,
    trending:   ['movies', 'trending'] as const,
    newReleases:['movies', 'new-releases'] as const,
    top10:      ['movies', 'top10'] as const,
    african:    ['movies', 'african'] as const,
    detail:     (id: string) => ['movies', id] as const,
    stream:     (id: string) => ['movies', id, 'stream'] as const,
    browse:     (filters: SearchFilters) => ['movies', 'browse', filters] as const,
  },
  series: {
    all:    ['series'] as const,
    detail: (id: string) => ['series', id] as const,
  },
  categories: ['categories'] as const,
  user: {
    profile:    ['user', 'profile'] as const,
    watchlist:  ['user', 'watchlist'] as const,
    history:    ['user', 'history'] as const,
    downloads:  ['user', 'downloads'] as const,
    subscription: ['user', 'subscription'] as const,
  },
  notifications: ['notifications'] as const,
  plans:        ['plans'] as const,
  live:         ['live'] as const,
  search:       (q: string) => ['search', q] as const,
  progress:     (id: string) => ['progress', id] as const,
};

// ─── Movies ───────────────────────────────────────────────────────────────────

export function useFeaturedMovies() {
  return useQuery({
    queryKey: queryKeys.movies.featured,
    queryFn: () => apiClient.get<ApiResponse<Movie[]>>('/movies/featured').then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });
}

export function useTrendingMovies() {
  return useQuery({
    queryKey: queryKeys.movies.trending,
    queryFn: () => apiClient.get<ApiResponse<Movie[]>>('/movies/trending').then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });
}

export function useNewReleases() {
  return useQuery({
    queryKey: queryKeys.movies.newReleases,
    queryFn: () => apiClient.get<ApiResponse<Movie[]>>('/movies/new-releases').then((r) => r.data),
  });
}

export function useTop10Movies() {
  return useQuery({
    queryKey: queryKeys.movies.top10,
    queryFn: () => apiClient.get<ApiResponse<Movie[]>>('/movies/top10').then((r) => r.data),
    staleTime: 60 * 60 * 1000, // 1 hour
  });
}

export function useAfricanMovies() {
  return useQuery({
    queryKey: queryKeys.movies.african,
    queryFn: () =>
      apiClient.get<ApiResponse<Movie[]>>('/movies/browse', { region: 'africa' }).then((r) => r.data),
  });
}

export function useMovie(slug: string) {
  return useQuery({
    queryKey: queryKeys.movies.detail(slug),
    queryFn: () => apiClient.get<ApiResponse<Movie>>(`/movies/${slug}`).then((r) => r.data),
    enabled: !!slug,
  });
}

export function useStreamSession(movieId: string) {
  return useQuery({
    queryKey: queryKeys.movies.stream(movieId),
    queryFn: () =>
      apiClient.get<ApiResponse<{ signedUrl: string; hlsManifestUrl: string; resumePosition: number }>>(
        `/streaming/session/${movieId}`,
      ).then((r) => r.data),
    enabled: !!movieId,
    staleTime: 10 * 60 * 1000, // 10 min — URL expiry
    gcTime: 11 * 60 * 1000,
  });
}

export function useBrowseMovies(filters: SearchFilters) {
  return useInfiniteQuery({
    queryKey: queryKeys.movies.browse(filters),
    queryFn: ({ pageParam = 1 }) =>
      apiClient
        .get<ApiResponse<Movie[]> & { meta: PaginationMeta }>('/movies/browse', {
          ...filters,
          page: pageParam,
        })
        .then((r) => r),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta.hasNext ? last.meta.page + 1 : undefined,
  });
}

// ─── Categories ───────────────────────────────────────────────────────────────

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: () => apiClient.get<ApiResponse<Category[]>>('/categories').then((r) => r.data),
    staleTime: 30 * 60 * 1000,
  });
}

// ─── Watchlist ────────────────────────────────────────────────────────────────

export function useWatchlist() {
  const { data: session } = useSession();
  return useQuery({
    queryKey: queryKeys.user.watchlist,
    queryFn: () => apiClient.get<ApiResponse<Movie[]>>('/users/me/watchlist').then((r) => r.data),
    enabled: !!session,
  });
}

export function useToggleWatchlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ movieId, add }: { movieId: string; add: boolean }) =>
      add
        ? apiClient.post(`/users/me/watchlist/${movieId}`)
        : apiClient.delete(`/users/me/watchlist/${movieId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.user.watchlist }),
  });
}

// ─── Watch Progress ───────────────────────────────────────────────────────────

export function useWatchProgress(contentId: string, contentType: 'movie' | 'episode') {
  const { data: session } = useSession();
  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const saveProgress = useCallback(
    (position: number, duration: number) => {
      if (!session) return;
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        apiClient
          .post('/streaming/progress', { contentId, contentType, position, duration })
          .catch(() => {/* silent */});
      }, 2000);
    },
    [session, contentId, contentType],
  );

  useEffect(() => () => clearTimeout(saveTimerRef.current), []);

  return { saveProgress };
}

export function useContentProgress(contentIds: string[]) {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['progress', ...contentIds],
    queryFn: () =>
      apiClient
        .post<ApiResponse<Record<string, WatchProgress>>>('/streaming/progress/bulk', { contentIds })
        .then((r) => r.data),
    enabled: !!session && contentIds.length > 0,
  });
}

// ─── Subscription ─────────────────────────────────────────────────────────────

export function useSubscription() {
  const { data: session } = useSession();
  return useQuery({
    queryKey: queryKeys.user.subscription,
    queryFn: () =>
      apiClient.get<ApiResponse<Subscription>>('/subscriptions/me').then((r) => r.data),
    enabled: !!session,
  });
}

export function usePlans() {
  return useQuery({
    queryKey: queryKeys.plans,
    queryFn: () => apiClient.get<ApiResponse<Plan[]>>('/plans').then((r) => r.data),
    staleTime: 60 * 60 * 1000,
  });
}

// ─── Notifications ────────────────────────────────────────────────────────────

export function useNotifications() {
  const { data: session } = useSession();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.notifications,
    queryFn: () =>
      apiClient.get<ApiResponse<Notification[]>>('/notifications').then((r) => r.data),
    enabled: !!session,
    refetchInterval: 60 * 1000, // poll every minute
  });

  const markRead = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/notifications/${id}/read`),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.notifications }),
  });

  const markAllRead = useMutation({
    mutationFn: () => apiClient.post('/notifications/read-all'),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.notifications }),
  });

  const unreadCount = data?.filter((n) => !n.isRead).length ?? 0;

  return { notifications: data ?? [], unreadCount, isLoading, markRead, markAllRead };
}

// ─── Search ───────────────────────────────────────────────────────────────────

export function useSearch() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  const { data: results, isLoading } = useQuery({
    queryKey: queryKeys.search(deferredQuery),
    queryFn: () =>
      apiClient
        .get<ApiResponse<{ movies: Movie[]; series: Series[] }>>('/search', { q: deferredQuery, limit: 10 })
        .then((r) => r.data),
    enabled: deferredQuery.length >= 2,
    staleTime: 30 * 1000,
  });

  return { query, setQuery, results, isLoading };
}

// ─── Live Streams ─────────────────────────────────────────────────────────────

export function useLiveStreams() {
  return useQuery({
    queryKey: queryKeys.live,
    queryFn: () => apiClient.get<ApiResponse<LiveStream[]>>('/live').then((r) => r.data),
    refetchInterval: 30 * 1000,
  });
}

// ─── User Profile ─────────────────────────────────────────────────────────────

export function useUserProfile() {
  const { data: session } = useSession();
  return useQuery({
    queryKey: queryKeys.user.profile,
    queryFn: () =>
      apiClient.get<ApiResponse<import('@/types').User>>('/users/me').then((r) => r.data),
    enabled: !!session,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<import('@/types').User>) =>
      apiClient.patch<ApiResponse<import('@/types').User>>('/users/me', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.user.profile }),
  });
}
