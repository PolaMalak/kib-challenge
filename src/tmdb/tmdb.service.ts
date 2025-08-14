import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AxiosResponse, AxiosError } from 'axios';
import { Movie } from '../entities/movie.entity';
import { Genre } from '../entities/genre.entity';
import { ITmdbMovieDetails } from '../types/interfaces/tmdb-movie.interface';
import { ITmdbGenreDetails } from '../types/interfaces/tmdb-genre.interface';
import { ITmdbResponse } from '../types/interfaces/tmdb-response.interface';
import { EMovieStatus } from '../types/enums/movie-status.enum';

interface TmdbErrorResponse {
  message?: string;
  status_message?: string;
}

@Injectable()
export class TmdbService {
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('tmdb.apiKey') || '';
    this.baseUrl = this.configService.get<string>('tmdb.baseUrl') || '';

    if (!this.apiKey) {
      throw new Error('TMDB API key is required');
    }
  }

  private async makeRequest<T = any>(
    endpoint: string,
    params: Record<string, any> = {},
  ): Promise<T> {
    try {
      const axios = (await import('axios')).default;
      const response: AxiosResponse<T> = await axios.get(
        `${this.baseUrl}${endpoint}`,
        {
          params: {
            api_key: this.apiKey,
            ...params,
          },
        },
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      const errorResponse = axiosError.response?.data as
        | TmdbErrorResponse
        | undefined;
      const errorMessage =
        errorResponse?.message ||
        errorResponse?.status_message ||
        'Unknown TMDB API error';
      const statusCode =
        axiosError.response?.status || HttpStatus.INTERNAL_SERVER_ERROR;

      throw new HttpException(`TMDB API Error: ${errorMessage}`, statusCode);
    }
  }

  async getPopularMovies(page: number = 1): Promise<ITmdbResponse> {
    return this.makeRequest('/movie/popular', { page });
  }

  async getNowPlayingMovies(page: number = 1): Promise<ITmdbResponse> {
    return this.makeRequest('/movie/now_playing', { page });
  }

  async getTopRatedMovies(page: number = 1): Promise<ITmdbResponse> {
    return this.makeRequest('/movie/top_rated', { page });
  }

  async getUpcomingMovies(page: number = 1): Promise<ITmdbResponse> {
    return this.makeRequest('/movie/upcoming', { page });
  }

  async searchMovies(query: string, page: number = 1): Promise<ITmdbResponse> {
    return this.makeRequest('/search/movie', { query, page });
  }

  async getMovieDetails(movieId: number): Promise<ITmdbMovieDetails> {
    return this.makeRequest(`/movie/${movieId}`);
  }

  async getMovieGenres(): Promise<ITmdbGenreDetails[]> {
    return this.makeRequest('/genre/movie/list');
  }

  transformMovieData(
    tmdbMovie: ITmdbMovieDetails,
    status: EMovieStatus = EMovieStatus.POPULAR,
  ): Partial<Movie> {
    return {
      tmdbId: tmdbMovie.id,
      title: tmdbMovie.title,
      overview: tmdbMovie.overview,
      posterPath: tmdbMovie.poster_path || undefined,
      backdropPath: tmdbMovie.backdrop_path || undefined,
      rating: tmdbMovie.vote_average,
      voteCount: tmdbMovie.vote_count,
      releaseDate: tmdbMovie.release_date
        ? new Date(tmdbMovie.release_date)
        : new Date(),
      originalLanguage: tmdbMovie.original_language,
      adult: tmdbMovie.adult || false,
      genreIds: tmdbMovie.genres.map((genre) => genre.id) || [],
      status,
      isSynced: false,
    };
  }

  transformGenreData(tmdbGenre: ITmdbGenreDetails): Partial<Genre> {
    return {
      tmdbId: tmdbGenre.id,
      name: tmdbGenre.name,
      movieIds: [],
    };
  }

  getPaginationParams(page: number = 1, limit: number = 20) {
    const offset = (page - 1) * limit;
    return { limit, offset };
  }

  getImageUrl(path: string, size: string = 'w500'): string {
    if (!path) return '';
    return `https://image.tmdb.org/t/p/${size}${path}`;
  }
}
