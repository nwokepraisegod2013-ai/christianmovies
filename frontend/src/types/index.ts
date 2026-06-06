// ─── User & Auth ──────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  role: UserRole;
  subscription?: Subscription;
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export type UserRole = 'user' | 'admin' | 'moderator' | 'content_manager';

export interface UserPreferences {
  language: string;
  subtitleLanguage: string;
  autoplay: boolean;
  videoQuality: VideoQuality;
  notificationsEnabled: boolean;
  emailNotifications: boolean;
  parentalControlEnabled: boolean;
  parentalControlPin?: string;
}

export type VideoQuality = 'auto' | '240p' | '480p' | '720p' | '1080p' | '4k';

// ─── Content ──────────────────────────────────────────────────────────────────

export interface Movie {
  id: string;
  slug: string;
  title: string;
  description: string;
  longDescription?: string;
  releaseYear: number;
  duration: number; // in seconds
  rating: ContentRating;
  genres: Genre[];
  categories: Category[];
  tags: string[];
  cast: CastMember[];
  director?: string;
  studio?: Studio;
  ministry?: Ministry;
  thumbnailUrl: string;
  backdropUrl: string;
  trailerUrl?: string;
  streamUrl?: string; // signed, expires
  hlsManifestUrl?: string;
  hasSubtitles: boolean;
  subtitleLanguages: string[];
  audioLanguages: string[];
  averageRating: number;
  totalRatings: number;
  totalViews: number;
  isFeatured: boolean;
  isPremium: boolean;
  isDownloadable: boolean;
  status: ContentStatus;
  country: string;
  language: string;
  createdAt: string;
  updatedAt: string;
}

export interface Series {
  id: string;
  slug: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  backdropUrl: string;
  genres: Genre[];
  seasons: Season[];
  totalEpisodes: number;
  status: ContentStatus;
  isPremium: boolean;
  releaseYear: number;
  averageRating: number;
  createdAt: string;
}

export interface Season {
  id: string;
  seriesId: string;
  seasonNumber: number;
  title: string;
  description?: string;
  episodes: Episode[];
  thumbnailUrl?: string;
  releaseYear: number;
}

export interface Episode {
  id: string;
  seasonId: string;
  episodeNumber: number;
  title: string;
  description: string;
  duration: number;
  thumbnailUrl: string;
  hlsManifestUrl?: string;
  streamUrl?: string;
  hasSubtitles: boolean;
}

export type ContentStatus = 'draft' | 'processing' | 'published' | 'archived';
export type ContentRating = 'G' | 'PG' | 'PG-13' | 'TV-G' | 'TV-PG' | 'TV-14';

export interface Genre {
  id: string;
  name: string;
  slug: string;
  icon?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  thumbnailUrl?: string;
  movieCount: number;
}

export interface CastMember {
  id: string;
  name: string;
  role: string;
  avatarUrl?: string;
}

export interface Studio {
  id: string;
  name: string;
  logoUrl?: string;
  country: string;
}

export interface Ministry {
  id: string;
  name: string;
  logoUrl?: string;
  website?: string;
  country: string;
}

// ─── Streaming ────────────────────────────────────────────────────────────────

export interface StreamSession {
  sessionId: string;
  contentId: string;
  contentType: 'movie' | 'episode';
  signedUrl: string;
  hlsManifestUrl: string;
  expiresAt: string;
  drmToken?: string;
  resumePosition: number; // seconds
}

export interface WatchProgress {
  contentId: string;
  contentType: 'movie' | 'episode';
  position: number;
  duration: number;
  percentage: number;
  completed: boolean;
  updatedAt: string;
}

export interface LiveStream {
  id: string;
  title: string;
  description: string;
  ministry?: Ministry;
  thumbnailUrl: string;
  hlsUrl: string;
  viewerCount: number;
  isLive: boolean;
  startedAt?: string;
  scheduledAt?: string;
  chatEnabled: boolean;
}

// ─── Subscription & Payment ───────────────────────────────────────────────────

export interface Plan {
  id: string;
  name: string;
  slug: string;
  price: number;
  currency: string;
  interval: 'monthly' | 'yearly';
  features: string[];
  isPopular: boolean;
  maxProfiles: number;
  maxDownloads: number;
  qualityLimit: VideoQuality;
  stripePriceId?: string;
  paystackPlanCode?: string;
}

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  plan: Plan;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  paymentProvider: 'stripe' | 'paystack' | 'flutterwave';
  createdAt: string;
}

export type SubscriptionStatus =
  | 'active'
  | 'trialing'
  | 'past_due'
  | 'canceled'
  | 'unpaid'
  | 'incomplete';

export interface Payment {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed' | 'refunded';
  provider: 'stripe' | 'paystack' | 'flutterwave';
  description: string;
  createdAt: string;
}

// ─── Reviews & Interactions ───────────────────────────────────────────────────

export interface Review {
  id: string;
  userId: string;
  user: Pick<User, 'id' | 'firstName' | 'lastName' | 'avatarUrl'>;
  contentId: string;
  rating: number; // 1-5
  comment?: string;
  isVerified: boolean;
  likes: number;
  createdAt: string;
}

export interface WatchParty {
  id: string;
  hostId: string;
  contentId: string;
  content: Movie;
  roomCode: string;
  participants: WatchPartyParticipant[];
  isPlaying: boolean;
  currentPosition: number;
  maxParticipants: number;
  isPublic: boolean;
  createdAt: string;
}

export interface WatchPartyParticipant {
  userId: string;
  user: Pick<User, 'id' | 'firstName' | 'avatarUrl'>;
  joinedAt: string;
  isHost: boolean;
}

// ─── API Responses ────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error: string;
  details?: Record<string, string[]>;
}

// ─── Search ───────────────────────────────────────────────────────────────────

export interface SearchResult {
  movies: Movie[];
  series: Series[];
  categories: Category[];
  ministries: Ministry[];
  total: number;
  query: string;
}

export interface SearchFilters {
  query?: string;
  genres?: string[];
  categories?: string[];
  country?: string;
  language?: string;
  year?: number;
  rating?: ContentRating;
  isPremium?: boolean;
  sortBy?: 'relevance' | 'latest' | 'popular' | 'rating';
  page?: number;
  limit?: number;
}

// ─── Notifications ────────────────────────────────────────────────────────────

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  imageUrl?: string;
  actionUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export type NotificationType =
  | 'new_content'
  | 'live_starting'
  | 'subscription_expiring'
  | 'subscription_renewed'
  | 'payment_failed'
  | 'watch_party_invite'
  | 'system';
