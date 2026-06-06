import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { SearchService } from './search.service';

@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Search movies, series, categories' })
  search(@Query() query: { q: string; limit?: string; page?: string }) {
    return this.searchService.search({ q: query.q, limit: query.limit ? +query.limit : 20 });
  }

  @Get('suggestions')
  @Public()
  suggestions(@Query('q') q: string) { return this.searchService.getSuggestions(q); }

  @Get('trending')
  @Public()
  trending() { return this.searchService.getTrendingSearches(); }
}
