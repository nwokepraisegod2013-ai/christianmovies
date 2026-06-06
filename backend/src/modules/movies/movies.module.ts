import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { MoviesController } from './movies.controller';
import { MoviesService } from './movies.service';
import { StreamingModule } from '../streaming/streaming.module';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'video-processing' }),
    StreamingModule,
  ],
  controllers: [MoviesController],
  providers: [MoviesService],
  exports: [MoviesService],
})
export class MoviesModule {}
