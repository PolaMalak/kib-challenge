import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AdminService } from './admin.service';
import {
  CreateMovieDto,
  UpdateMovieDto,
  MovieQueryDto,
} from '../dto/movie.dto';
import { Movie } from '../entities/movie.entity';
import { Genre } from '../entities/genre.entity';
import { EMovieStatus } from '../types/enums/movie-status.enum';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminRoleGuard } from '../auth/admin-role.guard';

@ApiTags('admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, AdminRoleGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('movies')
  @ApiOperation({ summary: 'Create a new movie (Admin only)' })
  @ApiResponse({
    status: 201,
    description: 'Movie successfully created',
    type: Movie,
  })
  async createMovie(@Body() createMovieDto: CreateMovieDto): Promise<Movie> {
    return this.adminService.createMovie(createMovieDto);
  }

  @Get('movies')
  @ApiOperation({
    summary: 'Get all movies with filtering and pagination (Admin only)',
  })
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
  async findAllMovies(@Query() queryDto: MovieQueryDto): Promise<{
    movies: Movie[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.adminService.findAllMovies(queryDto);
  }

  @Post('movies/sync/tmdb/:tmdbId')
  @ApiOperation({ summary: 'Sync a movie from TMDB by TMDB ID (Admin only)' })
  @ApiParam({ name: 'tmdbId', description: 'TMDB Movie ID' })
  @ApiResponse({
    status: 201,
    description: 'Movie successfully synced',
    type: Movie,
  })
  async syncMovieFromTmdb(
    @Param('tmdbId') tmdbId: number,
    @Body('status') status?: EMovieStatus,
  ): Promise<Movie> {
    return this.adminService.syncMovieFromTmdb(tmdbId, status);
  }

  @Post('movies/sync/popular')
  @ApiOperation({ summary: 'Sync popular movies from TMDB (Admin only)' })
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
  @ApiResponse({ status: 201, description: 'Movies successfully synced' })
  async syncPopularMovies(
    @Query('page') page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    return this.adminService.syncPopularMovies(page);
  }

  @Post('movies/sync/now-playing')
  @ApiOperation({ summary: 'Sync now playing movies from TMDB (Admin only)' })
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
  @ApiResponse({ status: 201, description: 'Movies successfully synced' })
  async syncNowPlayingMovies(
    @Query('page') page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    return this.adminService.syncNowPlayingMovies(page);
  }

  @Post('movies/sync/top-rated')
  @ApiOperation({ summary: 'Sync top rated movies from TMDB (Admin only)' })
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
  @ApiResponse({ status: 201, description: 'Movies successfully synced' })
  async syncTopRatedMovies(
    @Query('page') page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    return this.adminService.syncTopRatedMovies(page);
  }

  @Post('movies/sync/upcoming')
  @ApiOperation({ summary: 'Sync upcoming movies from TMDB (Admin only)' })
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
  @ApiResponse({ status: 201, description: 'Movies successfully synced' })
  async syncUpcomingMovies(
    @Query('page') page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    return this.adminService.syncUpcomingMovies(page);
  }

  @Get('movies/search/:query')
  @ApiOperation({ summary: 'Search movies by query (Admin only)' })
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
    return this.adminService.searchMovies(query, page);
  }

  @Get('movies/genres')
  @ApiOperation({ summary: 'Get all genres (Admin only)' })
  @ApiResponse({ status: 200, description: 'List of genres' })
  async getGenres(): Promise<any[]> {
    console.log('heere');
    return this.adminService.getGenres();
  }

  @Get('movies/genres/:genreName/movies')
  @ApiOperation({ summary: 'Get movies by genre (Admin only)' })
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
    return this.adminService.getMoviesByGenre(genreName, page, limit);
  }

  @Post('genres/sync')
  @ApiOperation({ summary: 'Sync genres from TMDB (Admin only)' })
  @ApiResponse({
    status: 201,
    description: 'Genres successfully synced',
    type: [Genre],
  })
  async syncGenres(): Promise<any[]> {
    return this.adminService.syncGenresFromTmdb();
  }
  @Get('movies/:id')
  @ApiOperation({ summary: 'Get a movie by ID (Admin only)' })
  @ApiParam({ name: 'id', description: 'Movie ID' })
  @ApiResponse({ status: 200, description: 'Movie found', type: Movie })
  @ApiResponse({ status: 404, description: 'Movie not found' })
  async findMovieById(@Param('id') id: string): Promise<Movie> {
    return this.adminService.findMovieById(id);
  }

  @Put('movies/:id')
  @ApiOperation({ summary: 'Update a movie (Admin only)' })
  @ApiParam({ name: 'id', description: 'Movie ID' })
  @ApiResponse({
    status: 200,
    description: 'Movie successfully updated',
    type: Movie,
  })
  @ApiResponse({ status: 404, description: 'Movie not found' })
  async updateMovie(
    @Param('id') id: string,
    @Body() updateMovieDto: UpdateMovieDto,
  ): Promise<Movie> {
    return this.adminService.updateMovie(id, updateMovieDto);
  }

  @Delete('movies/:id')
  @ApiOperation({ summary: 'Delete a movie (Admin only)' })
  @ApiParam({ name: 'id', description: 'Movie ID' })
  @ApiResponse({ status: 200, description: 'Movie successfully deleted' })
  @ApiResponse({ status: 404, description: 'Movie not found' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteMovie(@Param('id') id: string): Promise<void> {
    return this.adminService.deleteMovie(id);
  }
}
