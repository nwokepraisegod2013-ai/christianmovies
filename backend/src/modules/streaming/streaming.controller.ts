import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { StreamingService } from './s3.service';
import type { User } from '@prisma/client';

@ApiTags('streaming')
@Controller('streaming')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class StreamingController {
  constructor(private readonly streamingService: StreamingService) {}

  @Get('session/:contentId')
  @ApiOperation({ summary: 'Create streaming session with signed HLS URL' })
  createSession(
    @Param('contentId') contentId: string,
    @CurrentUser() user: User,
  ) {
    return this.streamingService.createSession(contentId, 'movie', user);
  }

  @Get('session/episode/:episodeId')
  @ApiOperation({ summary: 'Create streaming session for episode' })
  createEpisodeSession(
    @Param('episodeId') episodeId: string,
    @CurrentUser() user: User,
  ) {
    return this.streamingService.createSession(episodeId, 'episode', user);
  }

  @Post('progress')
  @ApiOperation({ summary: 'Save watch progress' })
  saveProgress(
    @Body() body: { contentId: string; contentType: 'movie' | 'episode'; position: number; duration: number },
    @CurrentUser() user: User,
  ) {
    return this.streamingService.saveProgress(
      user.id, body.contentId, body.contentType, body.position, body.duration,
    );
  }

  @Post('progress/bulk')
  @ApiOperation({ summary: 'Get progress for multiple content items' })
  getBulkProgress(
    @Body() body: { contentIds: string[] },
    @CurrentUser() user: User,
  ) {
    return this.streamingService.getBulkProgress(user.id, body.contentIds);
  }
}
