import { Controller, Get, Patch, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UsersService } from './users.service';
import type { User } from '@prisma/client';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getMe(@CurrentUser() user: User) { return this.usersService.findById(user.id); }

  @Patch('me')
  updateMe(@CurrentUser() user: User, @Body() body: Partial<{ firstName: string; lastName: string; avatarUrl: string }>) {
    return this.usersService.updateProfile(user.id, body);
  }

  @Get('me/watchlist')
  getWatchlist(@CurrentUser() user: User) { return this.usersService.getWatchlist(user.id); }

  @Post('me/watchlist/:movieId')
  addToWatchlist(@CurrentUser() user: User, @Param('movieId') movieId: string) {
    return this.usersService.toggleWatchlist(user.id, movieId);
  }

  @Delete('me/watchlist/:movieId')
  removeFromWatchlist(@CurrentUser() user: User, @Param('movieId') movieId: string) {
    return this.usersService.toggleWatchlist(user.id, movieId);
  }

  @Get('me/history')
  getHistory(@CurrentUser() user: User) { return this.usersService.getWatchHistory(user.id); }
}
