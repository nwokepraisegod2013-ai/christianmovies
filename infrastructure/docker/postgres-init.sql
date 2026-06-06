-- ChristianMovies PostgreSQL Initialization

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- Performance indexes (created after Prisma migrations)
-- These are run separately after `prisma migrate deploy`

-- Full-text search on movies
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_movies_title_fts
  ON movies USING gin(to_tsvector('english', title));

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_movies_description_fts
  ON movies USING gin(to_tsvector('english', description));

-- Partial indexes for common queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_movies_published_featured
  ON movies(is_featured, total_views DESC)
  WHERE status = 'PUBLISHED';

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_movies_published_trending
  ON movies(total_views DESC, average_rating DESC)
  WHERE status = 'PUBLISHED';

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_movies_published_newest
  ON movies(created_at DESC)
  WHERE status = 'PUBLISHED';

-- User activity indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_watch_progress_user_movie
  ON watch_progress(user_id, movie_id);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_favorites_user
  ON favorites(user_id, added_at DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_user_unread
  ON notifications(user_id, created_at DESC)
  WHERE is_read = false;

-- Refresh tokens cleanup index
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_refresh_tokens_expires
  ON refresh_tokens(expires_at)
  WHERE is_revoked = false;

-- Subscription status
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_subscriptions_user_status
  ON subscriptions(user_id, status);
