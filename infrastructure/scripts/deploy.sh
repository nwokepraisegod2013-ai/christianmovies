#!/usr/bin/env bash
# ─── ChristianMovies — Production Deploy Script ────────────────────────────────
set -euo pipefail

COMPOSE="docker compose -f /opt/christianmovies/infrastructure/docker/docker-compose.yml"
APP_DIR="/opt/christianmovies"
LOG_DIR="/var/log/christianmovies"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

# Colors
GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'

log()   { echo -e "${GREEN}[$(date +'%H:%M:%S')] ✅ $1${NC}"; }
warn()  { echo -e "${YELLOW}[$(date +'%H:%M:%S')] ⚠️  $1${NC}"; }
error() { echo -e "${RED}[$(date +'%H:%M:%S')] ❌ $1${NC}"; exit 1; }

mkdir -p "$LOG_DIR"

# ─── Command Dispatcher ────────────────────────────────────────────────────────

case "${1:-help}" in

  deploy)
    log "Starting zero-downtime deploy..."
    cd "$APP_DIR"

    # Pull latest images
    log "Pulling latest Docker images..."
    $COMPOSE pull api web video-worker

    # Run DB migrations
    log "Running database migrations..."
    $COMPOSE run --rm api npx prisma migrate deploy

    # Rolling restart — API first
    log "Restarting API service..."
    $COMPOSE up -d --no-deps --force-recreate api
    sleep 20

    # Health check API
    if ! curl -sf "http://localhost:3001/v1/health" > /dev/null; then
      error "API health check failed after restart!"
    fi
    log "API health check passed"

    # Restart web
    log "Restarting web service..."
    $COMPOSE up -d --no-deps --force-recreate web
    sleep 15

    # Restart video worker
    log "Restarting video worker..."
    $COMPOSE up -d --no-deps --force-recreate video-worker

    # Cleanup old images
    docker image prune -f --filter "until=24h" 2>/dev/null || true

    log "Deploy complete! 🎉"
    ;;

  rollback)
    PREVIOUS_TAG="${2:-}"
    if [ -z "$PREVIOUS_TAG" ]; then
      error "Usage: $0 rollback <image-tag>"
    fi
    warn "Rolling back to tag: $PREVIOUS_TAG"
    cd "$APP_DIR"
    docker tag "ghcr.io/yourorg/christianmovies-api:$PREVIOUS_TAG" "ghcr.io/yourorg/christianmovies-api:latest"
    docker tag "ghcr.io/yourorg/christianmovies-web:$PREVIOUS_TAG" "ghcr.io/yourorg/christianmovies-web:latest"
    $COMPOSE up -d --no-deps --force-recreate api web
    log "Rollback complete"
    ;;

  backup-db)
    log "Backing up database..."
    mkdir -p "$APP_DIR/backups"
    BACKUP_FILE="$APP_DIR/backups/db_$TIMESTAMP.sql.gz"
    $COMPOSE exec -T postgres pg_dump -U cm_user christianmovies | gzip > "$BACKUP_FILE"
    log "Database backed up to: $BACKUP_FILE"
    # Keep only last 7 daily backups
    find "$APP_DIR/backups" -name "db_*.sql.gz" -mtime +7 -delete 2>/dev/null || true
    ;;

  restore-db)
    BACKUP="${2:-}"
    if [ -z "$BACKUP" ]; then
      error "Usage: $0 restore-db <backup-file.sql.gz>"
    fi
    warn "Restoring database from: $BACKUP"
    read -p "Are you sure? This will overwrite the current database! (yes/no): " confirm
    if [ "$confirm" != "yes" ]; then echo "Cancelled."; exit 0; fi
    gunzip -c "$BACKUP" | $COMPOSE exec -T postgres psql -U cm_user christianmovies
    log "Database restored"
    ;;

  logs)
    SERVICE="${2:-api}"
    $COMPOSE logs -f --tail=100 "$SERVICE"
    ;;

  status)
    log "Service Status:"
    $COMPOSE ps
    echo ""
    log "Disk Usage:"
    df -h /
    echo ""
    log "Memory:"
    free -h
    echo ""
    log "API Health:"
    curl -s "http://localhost:3001/v1/health" | python3 -m json.tool 2>/dev/null || echo "API unreachable"
    ;;

  clean-queue)
    log "Cleaning failed video processing jobs..."
    $COMPOSE exec redis redis-cli -a "$REDIS_PASSWORD" KEYS "bull:video-processing:*" | xargs $COMPOSE exec redis redis-cli -a "$REDIS_PASSWORD" DEL
    log "Queue cleaned"
    ;;

  ssl-renew)
    log "Renewing SSL certificates..."
    certbot renew --nginx --non-interactive
    $COMPOSE exec nginx nginx -s reload
    log "SSL renewed"
    ;;

  seed)
    log "Running database seed..."
    $COMPOSE run --rm api npx prisma db seed
    log "Seeding complete"
    ;;

  help|*)
    echo "ChristianMovies Deploy Script"
    echo ""
    echo "Usage: $0 <command> [args]"
    echo ""
    echo "Commands:"
    echo "  deploy              Zero-downtime rolling deploy"
    echo "  rollback <tag>      Rollback to previous image tag"
    echo "  backup-db           Backup PostgreSQL database"
    echo "  restore-db <file>   Restore database from backup"
    echo "  logs [service]      Tail logs (default: api)"
    echo "  status              Show service status and health"
    echo "  clean-queue         Clear failed video processing jobs"
    echo "  ssl-renew           Renew Let's Encrypt certificates"
    echo "  seed                Re-run database seed"
    ;;
esac
