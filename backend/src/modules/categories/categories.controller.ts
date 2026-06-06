import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { PrismaService } from '../../database/prisma.service';

@ApiTags('categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get() @Public()
  async getAll() {
    const cats = await this.prisma.category.findMany({ orderBy: { sortOrder: 'asc' } });
    const counts = await this.prisma.movieCategory.groupBy({ by: ['categoryId'], _count: true });
    const countMap = Object.fromEntries(counts.map((c) => [c.categoryId, c._count]));
    return cats.map((c) => ({ ...c, movieCount: countMap[c.id] ?? 0 }));
  }

  @Get(':slug') @Public()
  async getOne(@Param('slug') slug: string) {
    return this.prisma.category.findUnique({ where: { slug } });
  }
}
