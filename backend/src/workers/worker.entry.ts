import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { WorkerModule } from './worker.module';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(WorkerModule, {
    logger: ['error', 'warn', 'log', 'verbose'],
  });

  app.enableShutdownHooks();

  const logger = new Logger('VideoWorker');
  logger.log('🎬 ChristianMovies Video Processing Worker started');
  logger.log(`📦 Redis: ${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`);
  logger.log(`🗄️  Database: connected`);
}

bootstrap().catch((err) => {
  console.error('Worker failed to start:', err);
  process.exit(1);
});