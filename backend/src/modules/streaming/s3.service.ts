import { Injectable, ForbiddenException, NotFoundException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client, PutObjectCommand, GetObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { CloudFrontClient, CreateInvalidationCommand } from '@aws-sdk/client-cloudfront';
import * as crypto from 'crypto';
import { PrismaService } from '../../database/prisma.service';
import type { User } from '@prisma/client';

@Injectable()
export class S3Service {
  private readonly s3: S3Client;
  private readonly cf: CloudFrontClient;
  private readonly bucket: string;
  private readonly cfDistId: string;
  private readonly cfKeyPairId: string;
  private readonly cfPrivateKey: string;
  private readonly cdnDomain: string;
  private readonly logger = new Logger(S3Service.name);

  constructor(private readonly config: ConfigService) {
    this.s3 = new S3Client({
      region: config.get('AWS_REGION', 'us-east-1'),
      credentials: {
        accessKeyId: config.get('AWS_ACCESS_KEY_ID')!,
        secretAccessKey: config.get('AWS_SECRET_ACCESS_KEY')!,
      },
    });

    this.cf = new CloudFrontClient({
      region: config.get('AWS_REGION', 'us-east-1'),
      credentials: {
        accessKeyId: config.get('AWS_ACCESS_KEY_ID')!,
        secretAccessKey: config.get('AWS_SECRET_ACCESS_KEY')!,
      },
    });

    this.bucket = config.get('AWS_S3_BUCKET')!;
    this.cfDistId = config.get('CLOUDFRONT_DIST_ID')!;
    this.cfKeyPairId = config.get('CLOUDFRONT_KEY_PAIR_ID')!;
    this.cfPrivateKey = (config.get('CLOUDFRONT_PRIVATE_KEY') ?? '').replace(/\\n/g, '\n');
    this.cdnDomain = config.get('CDN_DOMAIN', 'cdn.christianmovies.com')!;
  }

  // ─── Presigned Upload URL (for direct browser upload) ─────────────────────────

  async getPresignedUploadUrl(key: string, contentType = 'video/mp4'): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
      ServerSideEncryption: 'AES256',
      Metadata: { 'uploaded-at': new Date().toISOString() },
    });
    return getSignedUrl(this.s3, command, { expiresIn: 3600 }); // 1 hour upload window
  }

  // ─── Presigned Download URL (CloudFront signed URL) ───────────────────────────

  getSignedCdnUrl(s3Key: string, expiresInSeconds = 3600): string {
    const url = `https://${this.cdnDomain}/${s3Key}`;
    const expires = Math.floor(Date.now() / 1000) + expiresInSeconds;

    // CloudFront Canned Policy
    const policy = JSON.stringify({
      Statement: [{
        Resource: url,
        Condition: { DateLessThan: { 'AWS:EpochTime': expires } },
      }],
    });

    const signature = crypto
      .createSign('RSA-SHA1')
      .update(policy)
      .sign(this.cfPrivateKey, 'base64')
      .replace(/\+/g, '-')
      .replace(/=/g, '_')
      .replace(/\//g, '~');

    return `${url}?Expires=${expires}&Signature=${signature}&Key-Pair-Id=${this.cfKeyPairId}`;
  }

  // ─── Check if object exists ───────────────────────────────────────────────────

  async objectExists(key: string): Promise<boolean> {
    try {
      await this.s3.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }));
      return true;
    } catch {
      return false;
    }
  }

  // ─── Invalidate CDN cache ─────────────────────────────────────────────────────

  async invalidateCdn(paths: string[]): Promise<void> {
    try {
      await this.cf.send(new CreateInvalidationCommand({
        DistributionId: this.cfDistId,
        InvalidationBatch: {
          CallerReference: Date.now().toString(),
          Paths: { Quantity: paths.length, Items: paths },
        },
      }));
    } catch (err) {
      this.logger.error('CloudFront invalidation failed', err);
    }
  }
}

// ─── Streaming Session Service ────────────────────────────────────────────────

@Injectable()
export class StreamingService {
  private readonly logger = new Logger(StreamingService.name);
  // HLS manifest signed for 1 hour; actual segments have separate signed tokens
  private readonly SESSION_TTL_SECONDS = 3600;

  constructor(
    private readonly prisma: PrismaService,
    private readonly s3Service: S3Service,
    private readonly config: ConfigService,
  ) {}

  async createSession(contentId: string, contentType: 'movie' | 'episode', user: User) {
    let hlsPrefix: string | null = null;
    let resumePosition = 0;

    if (contentType === 'movie') {
      const movie = await this.prisma.movie.findUnique({ where: { id: contentId } });
      if (!movie) throw new NotFoundException('Content not found.');
      if (movie.isPremium && !user['subscription']) {
        throw new ForbiddenException('This content requires a premium subscription.');
      }
      hlsPrefix = movie.hlsS3Prefix;
    } else {
      const episode = await this.prisma.episode.findUnique({ where: { id: contentId } });
      if (!episode) throw new NotFoundException('Content not found.');
      hlsPrefix = episode.hlsS3Prefix;
    }

    if (!hlsPrefix) throw new NotFoundException('Video not yet available.');

    // Get resume position
    const progress = contentType === 'movie'
      ? await this.prisma.watchProgress.findUnique({ where: { userId_movieId: { userId: user.id, movieId: contentId } } })
      : await this.prisma.watchProgress.findUnique({ where: { userId_episodeId: { userId: user.id, episodeId: contentId } } });

    if (progress && !progress.completed) resumePosition = progress.position;

    // Sign the HLS manifest URL via CloudFront
    const manifestKey = `${hlsPrefix}/master.m3u8`;
    const signedUrl = this.s3Service.getSignedCdnUrl(manifestKey, this.SESSION_TTL_SECONDS);

    // Log watch start
    this.prisma.watchHistory.create({
      data: {
        userId: user.id,
        ...(contentType === 'movie' ? { movieId: contentId } : { episodeId: contentId }),
        deviceType: 'web',
      },
    }).catch(() => {});

    return {
      sessionId: crypto.randomUUID(),
      contentId,
      contentType,
      signedUrl,
      hlsManifestUrl: signedUrl,
      expiresAt: new Date(Date.now() + this.SESSION_TTL_SECONDS * 1000).toISOString(),
      resumePosition,
    };
  }

  async saveProgress(
    userId: string,
    contentId: string,
    contentType: 'movie' | 'episode',
    position: number,
    duration: number,
  ): Promise<void> {
    const percentage = Math.min(100, Math.round((position / duration) * 100));
    const completed = percentage >= 90;

    const data = {
      position: Math.floor(position),
      duration: Math.floor(duration),
      percentage,
      completed,
    };

    if (contentType === 'movie') {
      await this.prisma.watchProgress.upsert({
        where: { userId_movieId: { userId, movieId: contentId } },
        create: { userId, movieId: contentId, ...data },
        update: data,
      });
    } else {
      await this.prisma.watchProgress.upsert({
        where: { userId_episodeId: { userId, episodeId: contentId } },
        create: { userId, episodeId: contentId, ...data },
        update: data,
      });
    }
  }

  async getBulkProgress(userId: string, contentIds: string[]): Promise<Record<string, unknown>> {
    const records = await this.prisma.watchProgress.findMany({
      where: { userId, movieId: { in: contentIds } },
    });
    return Object.fromEntries(records.map((r) => [r.movieId, r]));
  }
}
