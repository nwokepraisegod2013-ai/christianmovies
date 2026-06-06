import { Process, Processor, OnQueueFailed, OnQueueCompleted } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import { S3Service } from './s3.service';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
} from '@aws-sdk/client-s3';
import { Readable } from 'stream';

const execAsync = promisify(exec);

interface VideoJob {
  movieId: string;
  s3Key: string;
  episodeId?: string;
}

interface RenditionConfig {
  height: number;
  bitrate: string;
  audioBitrate: string;
  label: string;
}

const RENDITIONS: RenditionConfig[] = [
  { height: 240,  bitrate: '400k',  audioBitrate: '64k',  label: '240p' },
  { height: 480,  bitrate: '1200k', audioBitrate: '128k', label: '480p' },
  { height: 720,  bitrate: '2500k', audioBitrate: '128k', label: '720p' },
  { height: 1080, bitrate: '5000k', audioBitrate: '192k', label: '1080p' },
  { height: 2160, bitrate: '15000k',audioBitrate: '256k', label: '4K' },
];

@Processor('video-processing')
export class VideoProcessingWorker {
  private readonly logger = new Logger(VideoProcessingWorker.name);
  private readonly s3: S3Client;
  private readonly bucket: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly s3Service: S3Service,
    private readonly config: ConfigService,
  ) {
    this.s3 = new S3Client({
      region: config.get('AWS_REGION', 'us-east-1'),
      credentials: {
        accessKeyId: config.get('AWS_ACCESS_KEY_ID')!,
        secretAccessKey: config.get('AWS_SECRET_ACCESS_KEY')!,
      },
    });
    this.bucket = config.get('AWS_S3_BUCKET')!;
  }

  @Process('process-video')
  async handleVideoProcessing(job: Job<VideoJob>): Promise<void> {
    const { movieId, s3Key } = job.data;
    const tmpDir = path.join(os.tmpdir(), `cm-video-${movieId}-${Date.now()}`);

    this.logger.log(`Starting video processing for movie ${movieId}`);

    try {
      // 1. Update status to PROCESSING
      await this.prisma.movie.update({
        where: { id: movieId },
        data: { status: 'PROCESSING' },
      });

      await job.progress(5);

      // 2. Create temp directory
      fs.mkdirSync(tmpDir, { recursive: true });

      // 3. Download source video from S3
      const inputPath = path.join(tmpDir, 'source.mp4');
      await this.downloadFromS3(s3Key, inputPath);
      await job.progress(20);

      // 4. Probe video to get duration & dimensions
      const { duration, width, height } = await this.probeVideo(inputPath);
      this.logger.log(`Video info: ${width}x${height}, ${duration}s`);

      // 5. Determine which renditions to generate (don't upscale)
      const applicableRenditions = RENDITIONS.filter((r) => r.height <= height);
      if (!applicableRenditions.length) applicableRenditions.push(RENDITIONS[1]); // min 480p

      // 6. Generate HLS renditions
      const hlsDir = path.join(tmpDir, 'hls');
      fs.mkdirSync(hlsDir, { recursive: true });

      const progressPerRendition = 60 / applicableRenditions.length;
      const renditionPlaylists: string[] = [];

      for (let i = 0; i < applicableRenditions.length; i++) {
        const rendition = applicableRenditions[i];
        const renditionDir = path.join(hlsDir, rendition.label);
        fs.mkdirSync(renditionDir, { recursive: true });

        await this.generateHlsRendition(inputPath, renditionDir, rendition);
        renditionPlaylists.push(rendition.label);

        await job.progress(20 + (i + 1) * progressPerRendition);
        this.logger.log(`Generated ${rendition.label} rendition`);
      }

      // 7. Generate master playlist
      const masterPlaylistPath = path.join(hlsDir, 'master.m3u8');
      await this.generateMasterPlaylist(masterPlaylistPath, applicableRenditions, renditionPlaylists);

      await job.progress(85);

      // 8. Upload all HLS files to S3
      const hlsPrefix = `hls/movies/${movieId}`;
      await this.uploadHlsToS3(hlsDir, hlsPrefix);

      await job.progress(95);

      // 9. Update movie record
      await this.prisma.movie.update({
        where: { id: movieId },
        data: {
          hlsS3Prefix: hlsPrefix,
          duration: Math.round(duration),
          status: 'PUBLISHED',
        },
      });

      await job.progress(100);
      this.logger.log(`Video processing complete for movie ${movieId}`);

    } finally {
      // 10. Cleanup temp files
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      } catch {
        // Non-fatal
      }
    }
  }

  // ─── FFmpeg Operations ────────────────────────────────────────────────────────

  private async generateHlsRendition(
    inputPath: string,
    outputDir: string,
    rendition: RenditionConfig,
  ): Promise<void> {
    const cmd = [
      'ffmpeg -y',
      `-i "${inputPath}"`,
      `-vf "scale=-2:${rendition.height}"`,
      `-c:v libx264`,
      `-profile:v high`,
      `-level:v 4.1`,
      `-preset slow`,
      `-crf 23`,
      `-b:v ${rendition.bitrate}`,
      `-maxrate ${rendition.bitrate}`,
      `-bufsize ${parseInt(rendition.bitrate) * 2}k`,
      `-c:a aac`,
      `-b:a ${rendition.audioBitrate}`,
      `-ar 48000`,
      `-ac 2`,
      `-f hls`,
      `-hls_time 6`,
      `-hls_playlist_type vod`,
      `-hls_flags independent_segments`,
      `-hls_segment_type mpegts`,
      `-hls_segment_filename "${outputDir}/seg%04d.ts"`,
      `"${outputDir}/index.m3u8"`,
    ].join(' ');

    await execAsync(cmd, { maxBuffer: 1024 * 1024 * 50 });
  }

  private async generateMasterPlaylist(
    outputPath: string,
    renditions: RenditionConfig[],
    dirs: string[],
  ): Promise<void> {
    const BANDWIDTH: Record<string, number> = {
      '240p': 400000, '480p': 1200000, '720p': 2500000,
      '1080p': 5000000, '4K': 15000000,
    };
    const RESOLUTION: Record<string, string> = {
      '240p': '426x240', '480p': '854x480', '720p': '1280x720',
      '1080p': '1920x1080', '4K': '3840x2160',
    };

    let content = '#EXTM3U\n#EXT-X-VERSION:3\n\n';
    for (const r of renditions) {
      content += `#EXT-X-STREAM-INF:BANDWIDTH=${BANDWIDTH[r.label]},RESOLUTION=${RESOLUTION[r.label]},CODECS="avc1.640028,mp4a.40.2"\n`;
      content += `${r.label}/index.m3u8\n`;
    }

    fs.writeFileSync(outputPath, content, 'utf-8');
  }

  private async probeVideo(inputPath: string): Promise<{ duration: number; width: number; height: number }> {
    const { stdout } = await execAsync(
      `ffprobe -v quiet -print_format json -show_streams -show_format "${inputPath}"`,
    );
    const info = JSON.parse(stdout);
    const videoStream = info.streams.find((s: { codec_type: string }) => s.codec_type === 'video');
    const duration = parseFloat(info.format?.duration ?? videoStream?.duration ?? '0');
    return {
      duration,
      width: videoStream?.width ?? 1920,
      height: videoStream?.height ?? 1080,
    };
  }

  // ─── S3 Operations ────────────────────────────────────────────────────────────

  private async downloadFromS3(key: string, destPath: string): Promise<void> {
    const response = await this.s3.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
    const body = response.Body as Readable;
    const writer = fs.createWriteStream(destPath);
    await new Promise<void>((resolve, reject) => {
      body.pipe(writer);
      writer.on('finish', resolve);
      writer.on('error', reject);
    });
  }

  private async uploadHlsToS3(localDir: string, s3Prefix: string): Promise<void> {
    const files = this.getAllFiles(localDir);
    const uploads = files.map(async (filePath) => {
      const relative = path.relative(localDir, filePath);
      const s3Key = `${s3Prefix}/${relative.replace(/\\/g, '/')}`;
      const content = fs.readFileSync(filePath);
      const contentType = filePath.endsWith('.m3u8')
        ? 'application/x-mpegURL'
        : filePath.endsWith('.ts')
        ? 'video/MP2T'
        : 'application/octet-stream';

      await this.s3.send(new PutObjectCommand({
        Bucket: this.bucket,
        Key: s3Key,
        Body: content,
        ContentType: contentType,
        CacheControl: filePath.endsWith('.m3u8') ? 'max-age=0, no-cache' : 'max-age=31536000',
      }));
    });

    await Promise.all(uploads);
    this.logger.log(`Uploaded ${files.length} HLS files to s3://${this.bucket}/${s3Prefix}`);
  }

  private getAllFiles(dir: string): string[] {
    const results: string[] = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) results.push(...this.getAllFiles(fullPath));
      else results.push(fullPath);
    }
    return results;
  }

  // ─── Queue Callbacks ──────────────────────────────────────────────────────────

  @OnQueueCompleted()
  onCompleted(job: Job<VideoJob>) {
    this.logger.log(`Job ${job.id} completed for movie ${job.data.movieId}`);
  }

  @OnQueueFailed()
  async onFailed(job: Job<VideoJob>, err: Error) {
    this.logger.error(`Job ${job.id} failed for movie ${job.data.movieId}: ${err.message}`);
    await this.prisma.movie.update({
      where: { id: job.data.movieId },
      data: { status: 'DRAFT' },
    }).catch(() => {});
  }
}
