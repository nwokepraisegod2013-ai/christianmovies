import {
  Controller, Get, Post, Put, Patch, Delete, Body, Param,
  Query, UseGuards, UploadedFile, UseInterceptors, ParseUUIDPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { MoviesService } from './movies.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { BrowseMoviesDto } from './dto/browse-movies.dto';
import type { User } from '@prisma/client';

@ApiTags('movies')
@Controller('movies')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  // ─── Public Endpoints ─────────────────────────────────────────────────────────

  @Get('featured')
  @Public()
  @ApiOperation({ summary: 'Get featured movies for hero carousel' })
  getFeatured() {
    return this.moviesService.getFeatured();
  }

  @Get('trending')
  @Public()
  @ApiOperation({ summary: 'Get trending movies' })
  getTrending() {
    return this.moviesService.getTrending();
  }

  @Get('new-releases')
  @Public()
  @ApiOperation({ summary: 'Get newly released movies' })
  getNewReleases() {
    return this.moviesService.getNewReleases();
  }

  @Get('top10')
  @Public()
  @ApiOperation({ summary: 'Get top 10 movies' })
  getTop10() {
    return this.moviesService.getTop10();
  }

  @Get('browse')
  @Public()
  @ApiOperation({ summary: 'Browse movies with filters and pagination' })
  browse(@Query() dto: BrowseMoviesDto) {
    return this.moviesService.browse(dto);
  }

  @Get(':slug')
  @Public()
  @ApiOperation({ summary: 'Get movie by slug' })
  findOne(@Param('slug') slug: string) {
    return this.moviesService.findBySlug(slug);
  }

  // ─── Protected Endpoints ──────────────────────────────────────────────────────

  @Post()
  @ApiBearerAuth()
  @Roles('ADMIN', 'CONTENT_MANAGER')
  @ApiOperation({ summary: 'Create new movie (Admin only)' })
  create(@Body() dto: CreateMovieDto) {
    return this.moviesService.create(dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles('ADMIN', 'CONTENT_MANAGER')
  @ApiOperation({ summary: 'Update movie (Admin only)' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMovieDto,
  ) {
    return this.moviesService.update(id, dto);
  }

  @Post(':id/upload')
  @ApiBearerAuth()
  @Roles('ADMIN', 'CONTENT_MANAGER')
  @ApiOperation({ summary: 'Get presigned URL for video upload' })
  getUploadUrl(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('fileName') fileName: string,
  ) {
    return this.moviesService.getUploadPresignedUrl(id, fileName);
  }

  @Post(':id/process')
  @ApiBearerAuth()
  @Roles('ADMIN', 'CONTENT_MANAGER')
  @ApiOperation({ summary: 'Queue video for HLS processing' })
  processVideo(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('s3Key') s3Key: string,
  ) {
    return this.moviesService.queueVideoProcessing(id, s3Key);
  }
}
