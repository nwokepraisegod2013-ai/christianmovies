import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { PrismaModule } from '../database/prisma.module';
import { StreamingModule } from '../modules/streaming/streaming.module';
import { VideoProcessingWorker } from './video-processing.worker';

@Module({
  imports: [
    // Config (global)
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),

    // Bull queue backed by Redis
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get('REDIS_HOST', 'localhost'),
          port: config.get<number>('REDIS_PORT', 6379),
          password: config.get('REDIS_PASSWORD'),
        },
      }),
    }),

    // Register the video-processing queue
    BullModule.registerQueue({ name: 'video-processing' }),

    // Database
    PrismaModule,

    // S3 service lives inside StreamingModule
    StreamingModule,
  ],
  providers: [VideoProcessingWorker],
})
export class WorkerModule {}