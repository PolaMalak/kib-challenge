import { Injectable } from '@nestjs/common';
import { TmdbService } from '../tmdb/tmdb.service';
import { MovieService } from '../movie/movie.service';
import { GenreService } from '../genre/genre.service';
import { CreateMovieDto, MovieQueryDto } from '../dto/movie.dto';
import { EMovieStatus } from '../types/enums/movie-status.enum';
import { Movie } from '../entities/movie.entity';

@Injectable()
export class AdminService {
  constructor(
    private readonly movieService: MovieService,
    private readonly tmdbService: TmdbService,
    private readonly genreService: GenreService,
  ) {}

  async findAllMovies(
    queryDto: MovieQueryDto,
  ): Promise<{ movies: Movie[]; total: number; page: number; limit: number }> {
    return this.movieService.findAll(queryDto);
  }

  async findMovieById(id: string): Promise<Movie> {
    return this.movieService.findOne(id);
  }

  async updateMovie(id: string, movieData: Partial<Movie>): Promise<Movie> {
    return this.movieService.update(id, movieData);
  }

  async deleteMovie(id: string): Promise<void> {
    return this.movieService.remove(id);
  }

  async createMovie(movieData: CreateMovieDto): Promise<Movie> {
    return this.movieService.create(movieData);
  }
  async syncMovieFromTmdb(
    movieId: number,
    status: EMovieStatus = EMovieStatus.POPULAR,
  ): Promise<Movie> {
    return this.movieService.syncFromTmdb(movieId, status);
  }
  async syncPopularMovies(
    page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    return this.movieService.syncPopularMovies(page);
  }

  async syncNowPlayingMovies(
    page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    return this.movieService.syncNowPlayingMovies(page);
  }

  async syncTopRatedMovies(
    page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    return this.movieService.syncTopRatedMovies(page);
  }

  async syncUpcomingMovies(
    page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    return this.movieService.syncUpcomingMovies(page);
  }

  async searchMovies(
    query: string,
    page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    return this.movieService.searchMovies(query, page);
  }

  async getGenres(): Promise<any[]> {
    return this.movieService.getGenres();
  }

  async getMoviesByGenre(
    genreName: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{ movies: Movie[]; total: number }> {
    return this.movieService.getMoviesByGenre(genreName, page, limit);
  }

  async syncGenresFromTmdb(): Promise<any[]> {
    const tmdbGenres = await this.tmdbService.getMovieGenres();
    return this.genreService.syncFromTmdb(tmdbGenres);
  }
}
