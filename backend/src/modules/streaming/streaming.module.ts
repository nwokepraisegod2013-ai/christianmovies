import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { StreamingController } from './streaming.controller';
import { StreamingService, S3Service } from './s3.service';
import { VideoProcessingWorker } from '../../workers/video-processing.worker';

@Module({
  imports: [BullModule.registerQueue({ name: 'video-processing' })],
  controllers: [StreamingController],
  providers: [StreamingService, S3Service, VideoProcessingWorker],
  exports: [StreamingService, S3Service],
})
export class StreamingModule {}
