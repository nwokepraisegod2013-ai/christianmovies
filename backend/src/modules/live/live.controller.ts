import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { LiveService } from './live.service';

@ApiTags('live')
@Controller('live')
export class LiveController {
  constructor(private readonly liveService: LiveService) {}
  @Get() @Public() getAll() { return this.liveService.getLiveStreams(); }
  @Get(':id') @Public() getOne(@Param('id') id: string) { return this.liveService.getById(id); }
}
