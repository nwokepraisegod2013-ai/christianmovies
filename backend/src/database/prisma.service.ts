import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log: [
        { emit: 'event', level: 'query' },
        { emit: 'stdout', level: 'error' },
        { emit: 'stdout', level: 'warn' },
      ],
      errorFormat: 'pretty',
    });
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log('Database connected');

    // Log slow queries (>100ms) in development
    if (process.env.NODE_ENV === 'development') {
      (this.$on as (event: 'query', callback: (e: { duration: number; query: string }) => void) => void)(
        'query',
        (e: { duration: number; query: string }) => {
          if (e.duration > 100) {
            this.logger.warn(`Slow query (${e.duration}ms): ${e.query}`);
          }
        },
      );
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Database disconnected');
  }

  // Helper: clean up expired tokens (called by scheduler)
  async cleanupExpiredTokens(): Promise<void> {
    await this.refreshToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  }

  // Helper: soft-delete pattern
  async softDelete<T extends { id: string }>(
    model: string,
    id: string,
  ): Promise<void> {
    await (this as unknown as Record<string, { update: (args: { where: { id: string }; data: { deletedAt: Date } }) => Promise<T> }>)[model].update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
