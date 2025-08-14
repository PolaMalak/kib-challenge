import {
  Controller,
  Get,
  Query,
  Param,
  HttpException,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { TmdbService } from './tmdb.service';
import { ITmdbResponse } from '../types/interfaces/tmdb-response.interface';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('tmdb')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TmdbController {
  constructor(private readonly tmdbService: TmdbService) {}

  @Get('movies/popular')
  async getPopularMovies(
    @Query('page') page: number = 1,
  ): Promise<ITmdbResponse> {
    return this.tmdbService.getPopularMovies(page);
  }

  @Get('movies/now-playing')
  async getNowPlayingMovies(
    @Query('page') page: number = 1,
  ): Promise<ITmdbResponse> {
    return this.tmdbService.getNowPlayingMovies(page);
  }

  @Get('movies/top-rated')
  async getTopRatedMovies(
    @Query('page') page: number = 1,
  ): Promise<ITmdbResponse> {
    return this.tmdbService.getTopRatedMovies(page);
  }

  @Get('movies/upcoming')
  async getUpcomingMovies(
    @Query('page') page: number = 1,
  ): Promise<ITmdbResponse> {
    return this.tmdbService.getUpcomingMovies(page);
  }

  @Get('movies/search')
  async searchMovies(
    @Query('query') query: string,
    @Query('page') page: number = 1,
  ): Promise<ITmdbResponse> {
    if (!query) {
      throw new HttpException(
        'Query parameter is required',
        HttpStatus.BAD_REQUEST,
      );
    }
    return this.tmdbService.searchMovies(query, page);
  }

  @Get('movies/:id')
  async getMovieDetails(@Param('id') id: string) {
    const movieId = parseInt(id, 10);
    if (isNaN(movieId)) {
      throw new HttpException('Invalid movie ID', HttpStatus.BAD_REQUEST);
    }
    return this.tmdbService.getMovieDetails(movieId);
  }

  @Get('genres')
  async getMovieGenres(): Promise<any> {
    return this.tmdbService.getMovieGenres();
  }
}
