import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { subscription: { include: { plan: true } } },
    });
    if (!user) throw new NotFoundException('User not found.');
    return user;
  }

  async getWatchlist(userId: string) {
    const favs = await this.prisma.favorite.findMany({
      where: { userId },
      include: { movie: { include: { genres: { include: { genre: true } } } } },
      orderBy: { addedAt: 'desc' },
    });
    return favs.map((f) => f.movie);
  }

  async toggleWatchlist(userId: string, movieId: string): Promise<{ added: boolean }> {
    const existing = await this.prisma.favorite.findUnique({
      where: { userId_movieId: { userId, movieId } },
    });
    if (existing) {
      await this.prisma.favorite.delete({ where: { userId_movieId: { userId, movieId } } });
      return { added: false };
    }
    await this.prisma.favorite.create({ data: { userId, movieId } });
    return { added: true };
  }

  async getWatchHistory(userId: string) {
    return this.prisma.watchHistory.findMany({
      where: { userId },
      include: { movie: { select: { id: true, title: true, slug: true, thumbnailUrl: true, duration: true } } },
      orderBy: { watchedAt: 'desc' },
      take: 50,
    });
  }

  async updateProfile(userId: string, data: Partial<{ firstName: string; lastName: string; avatarUrl: string }>) {
    return this.prisma.user.update({ where: { id: userId }, data });
  }
}
