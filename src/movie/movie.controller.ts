import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { MovieService } from './movie.service';
import { MovieQueryDto } from '../dto/movie.dto';
import { Movie } from '../entities/movie.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('movies')
@Controller('movies')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MovieController {
  constructor(private readonly movieService: MovieService) {}

  @Get()
  @ApiOperation({ summary: 'Get all movies with filtering and pagination' })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Search by movie title',
  })
  @ApiQuery({
    name: 'genre',
    required: false,
    description: 'Filter by genre name',
  })
  @ApiQuery({
    name: 'language',
    required: false,
    description: 'Filter by original language',
  })
  @ApiQuery({
    name: 'minRating',
    required: false,
    description: 'Minimum rating filter',
  })
  @ApiQuery({
    name: 'maxRating',
    required: false,
    description: 'Maximum rating filter',
  })
  @ApiQuery({
    name: 'year',
    required: false,
    description: 'Filter by release year',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filter by movie status',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Items per page',
    example: 20,
  })
  async findAll(@Query() queryDto: MovieQueryDto): Promise<{
    movies: Movie[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.movieService.findAll(queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a movie by ID' })
  @ApiParam({ name: 'id', description: 'Movie ID' })
  @ApiResponse({ status: 200, description: 'Movie found', type: Movie })
  @ApiResponse({ status: 404, description: 'Movie not found' })
  async findOne(@Param('id') id: string): Promise<Movie> {
    return this.movieService.findOne(id);
  }

  @Get('search/:query')
  @ApiOperation({ summary: 'Search movies by query' })
  @ApiParam({ name: 'query', description: 'Search query' })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Items per page',
    example: 20,
  })
  @ApiResponse({ status: 200, description: 'Search results' })
  async searchMovies(
    @Param('query') query: string,
    @Query('page') page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    return this.movieService.searchMovies(query, page);
  }

  @Get('genres')
  @ApiOperation({ summary: 'Get all genres' })
  @ApiResponse({ status: 200, description: 'List of genres' })
  async getGenres(): Promise<any[]> {
    return this.movieService.getGenres();
  }

  @Get('genres/:genreName/movies')
  @ApiOperation({ summary: 'Get movies by genre' })
  @ApiParam({ name: 'genreName', description: 'Genre name' })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Items per page',
    example: 20,
  })
  @ApiResponse({ status: 200, description: 'Movies by genre' })
  async getMoviesByGenre(
    @Param('genreName') genreName: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ): Promise<{ movies: Movie[]; total: number }> {
    return this.movieService.getMoviesByGenre(genreName, page, limit);
  }
}
