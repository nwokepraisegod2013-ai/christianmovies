import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import * as helmet from 'helmet';
import * as compression from 'compression';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'verbose'],
  });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3001);
  const nodeEnv = configService.get<string>('NODE_ENV', 'development');

  // ─── Security ───────────────────────────────────────────────────────────────
  app.use(
    (helmet as unknown as typeof import('helmet').default)({
      crossOriginEmbedderPolicy: false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
          scriptSrc: ["'self'"],
        },
      },
    }),
  );
  app.use((compression as unknown as () => import('express').RequestHandler)());

  // ─── CORS ────────────────────────────────────────────────────────────────────
  app.enableCors({
    origin: [
      'https://christianmovies.com',
      'https://www.christianmovies.com',
      'https://admin.christianmovies.com',
      ...(nodeEnv === 'development' ? ['http://localhost:3000', 'http://localhost:3002'] : []),
    ],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID', 'X-Client', 'X-App-Version'],
    credentials: true,
    maxAge: 86400,
  });

  // ─── Global Prefix ───────────────────────────────────────────────────────────
  app.setGlobalPrefix('v1');

  // ─── Validation ──────────────────────────────────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // ─── Global Filters & Interceptors ───────────────────────────────────────────
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new LoggingInterceptor(), new TransformInterceptor());

  // ─── Swagger (dev/staging only) ───────────────────────────────────────────────
  if (nodeEnv !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('ChristianMovies API')
      .setDescription('The ChristianMovies streaming platform REST API')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('auth', 'Authentication & Authorization')
      .addTag('movies', 'Movies & Content')
      .addTag('streaming', 'Video Streaming')
      .addTag('subscriptions', 'Subscription Management')
      .addTag('payments', 'Payment Processing')
      .addTag('search', 'Content Search')
      .addTag('live', 'Live Streaming')
      .addTag('notifications', 'Push Notifications')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('docs', app, document, {
      swaggerOptions: { persistAuthorization: true },
    });

    Logger.log(`📖 Swagger docs: http://localhost:${port}/docs`, 'Bootstrap');
  }

  // ─── Shutdown Hooks ───────────────────────────────────────────────────────────
  app.enableShutdownHooks();

  await app.listen(port, '0.0.0.0');
  Logger.log(`🚀 ChristianMovies API running on port ${port}`, 'Bootstrap');
  Logger.log(`🌍 Environment: ${nodeEnv}`, 'Bootstrap');
}

bootstrap().catch((err) => {
  Logger.error('Failed to start application', err);
  process.exit(1);
});
