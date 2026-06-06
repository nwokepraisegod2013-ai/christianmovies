import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class LiveService {
  constructor(private readonly prisma: PrismaService) {}

  async getLiveStreams() {
    return this.prisma.liveStream.findMany({
      where: { OR: [{ isLive: true }, { scheduledAt: { gte: new Date() } }] },
      include: { ministry: true },
      orderBy: [{ isLive: 'desc' }, { scheduledAt: 'asc' }],
    });
  }

  async getById(id: string) {
    return this.prisma.liveStream.findUnique({ where: { id }, include: { ministry: true } });
  }

  async incrementViewers(id: string) {
    return this.prisma.liveStream.update({ where: { id }, data: { viewerCount: { increment: 1 } } });
  }

  async decrementViewers(id: string) {
    return this.prisma.liveStream.update({ where: { id }, data: { viewerCount: { decrement: 1 } } });
  }
}
