import { Controller, Get } from '@nestjs/common';
import { Public } from './common/decorators/public.decorator';
import { PrismaService } from './database/prisma.service';

@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  @Public()
  async health() {
    let dbStatus = 'ok';
    try { await this.prisma.$queryRaw`SELECT 1`; } catch { dbStatus = 'error'; }
    return {
      status: 'ok',
      version: process.env.npm_package_version ?? '1.0.0',
      timestamp: new Date().toISOString(),
      services: { database: dbStatus },
    };
  }

  @Get()
  @Public()
  root() {
    return { name: 'ChristianMovies API', version: '1.0.0', docs: '/docs' };
  }
}
