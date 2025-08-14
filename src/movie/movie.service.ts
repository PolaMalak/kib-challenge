import {
  Injectable,
  HttpException,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere } from 'typeorm';
import { Movie } from '../entities/movie.entity';
import { Genre } from '../entities/genre.entity';
import { Rating } from '../entities/rating.entity';
import { Watchlist } from '../entities/watchlist.entity';
import { TmdbService } from '../tmdb/tmdb.service';
import { CacheService } from '../cache/cache.service';
import { GenreService } from '../genre/genre.service';
import {
  CreateMovieDto,
  UpdateMovieDto,
  MovieQueryDto,
} from '../dto/movie.dto';
import { ITmdbMovieDetails } from '../types/interfaces/tmdb-movie.interface';
import { EMovieStatus } from '../types/enums/movie-status.enum';
import { IFindOptions } from '../types/interfaces/find-options.interface';

@Injectable()
export class MovieService {
  constructor(
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
    @InjectRepository(Rating)
    private readonly ratingRepository: Repository<Rating>,
    @InjectRepository(Watchlist)
    private readonly tmdbService: TmdbService,
    private readonly cacheService: CacheService,
    private readonly genreService: GenreService,
  ) {}

  async create(createMovieDto: CreateMovieDto): Promise<Movie> {
    const cacheKey = this.cacheService.generateMovieTmdbKey(
      createMovieDto.tmdbId,
    );
    const cachedMovie = await this.cacheService.get<Movie>(cacheKey);

    if (cachedMovie) {
      return cachedMovie;
    }

    const existingMovie = await this.movieRepository.findOne({
      where: { tmdbId: createMovieDto.tmdbId },
    });

    if (existingMovie) {
      throw new HttpException('Movie already exists', HttpStatus.CONFLICT);
    }

    const tmdbMovie: ITmdbMovieDetails = await this.tmdbService.getMovieDetails(
      createMovieDto.tmdbId,
    );

    if (tmdbMovie.genres && tmdbMovie.genres.length > 0) {
      await this.genreService.syncFromTmdb(tmdbMovie.genres);
    }

    const movie = this.movieRepository.create({
      ...createMovieDto,
      ...this.tmdbService.transformMovieData(tmdbMovie, createMovieDto.status),
    });

    const savedMovie = await this.movieRepository.save(movie);

    await this.cacheService.set(cacheKey, savedMovie, 3600);

    return savedMovie;
  }

  async findAll(
    queryDto: MovieQueryDto,
  ): Promise<{ movies: Movie[]; total: number; page: number; limit: number }> {
    const {
      search,
      genre,
      language,
      minRating,
      maxRating,
      year,
      status,
      page = 1,
      limit = 20,
    } = queryDto;

    const cacheKey = this.cacheService.generateMoviesListKey(queryDto);
    const cachedResult = await this.cacheService.get<{
      movies: Movie[];
      total: number;
      page: number;
      limit: number;
    }>(cacheKey);

    if (cachedResult) {
      return cachedResult;
    }

    const where: Record<string, any> = {};
    const relations = ['genres', 'ratings'];

    if (search) {
      where.title = Like(`%${search}%`);
    }

    if (genre) {
      where.genres = { name: Like(`%${genre}%`) };
    }

    if (language) {
      where.originalLanguage = language;
    }

    if (minRating !== undefined || maxRating !== undefined) {
      where.rating = {};
      if (minRating !== undefined) {
        Object.assign(where.rating, { $gte: minRating });
      }
      if (maxRating !== undefined) {
        Object.assign(where.rating, { $lte: maxRating });
      }
    }

    if (year) {
      where.releaseDate = Like(`%${year}%`);
    }

    if (status) {
      where.status = status;
    }

    const [movies, total] = await this.movieRepository.findAndCount({
      where,
      relations,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    const moviesWithAvgRating = movies.map((movie) => ({
      ...movie,
      averageRating: this.calculateAverageRating(movie.ratings),
    }));

    const result = {
      movies: moviesWithAvgRating,
      total,
      page,
      limit,
    };

    await this.cacheService.set(cacheKey, result, 1800);

    return result;
  }

  async findOne(id: string): Promise<Movie> {
    const cacheKey = this.cacheService.generateMovieKey(id);
    const cachedMovie = await this.cacheService.get<Movie>(cacheKey);

    if (cachedMovie) {
      return cachedMovie;
    }

    const movie = await this.movieRepository.findOne({
      where: { id },
      relations: ['genres', 'ratings', 'watchlists'],
    });

    if (!movie) {
      throw new NotFoundException(`Movie with ID ${id} not found`);
    }

    const movieWithRating = {
      ...movie,
      averageRating: this.calculateAverageRating(movie.ratings),
    };

    await this.cacheService.set(cacheKey, movieWithRating, 3600);

    return movieWithRating;
  }

  async update(id: string, updateMovieDto: UpdateMovieDto): Promise<Movie> {
    const movie = await this.findOne(id);

    Object.assign(movie, updateMovieDto);

    const updatedMovie = await this.movieRepository.save(movie);

    await this.cacheService.del(this.cacheService.generateMovieKey(id));
    await this.cacheService.del(
      this.cacheService.generateMovieTmdbKey(movie.tmdbId),
    );

    return updatedMovie;
  }

  async remove(id: string): Promise<void> {
    const movie = await this.findOne(id);
    await this.movieRepository.remove(movie);

    await this.cacheService.del(this.cacheService.generateMovieKey(id));
    await this.cacheService.del(
      this.cacheService.generateMovieTmdbKey(movie.tmdbId),
    );
  }

  async syncFromTmdb(
    movieId: number,
    status: EMovieStatus = EMovieStatus.POPULAR,
  ): Promise<Movie> {
    const tmdbMovie: ITmdbMovieDetails =
      await this.tmdbService.getMovieDetails(movieId);

    if (tmdbMovie.genres && tmdbMovie.genres.length > 0) {
      await this.genreService.syncFromTmdb(tmdbMovie.genres);
    }

    let movie = await this.findMovieByTmdbId(tmdbMovie.id);

    if (!movie) {
      movie = await this.create({
        tmdbId: tmdbMovie.id,
        title: tmdbMovie.title,
        overview: tmdbMovie.overview,
        posterPath: tmdbMovie?.poster_path || undefined,
        backdropPath: tmdbMovie?.backdrop_path || undefined,
        rating: tmdbMovie.vote_average,
        voteCount: tmdbMovie.vote_count,
        releaseDate: tmdbMovie?.release_date
          ? new Date(tmdbMovie.release_date)
          : new Date(),
        originalLanguage: tmdbMovie.original_language,
        adult: tmdbMovie.adult || false,
        genreIds: tmdbMovie.genres.map((genre) => genre.id) || [],
        status,
        isSynced: true,
      });
    } else {
      movie = await this.update(movie.id, {
        title: tmdbMovie.title,
        overview: tmdbMovie.overview,
        posterPath: tmdbMovie?.poster_path || undefined,
        backdropPath: tmdbMovie?.backdrop_path || undefined,
        rating: tmdbMovie.vote_average,
        voteCount: tmdbMovie.vote_count,
        releaseDate: tmdbMovie.release_date
          ? new Date(tmdbMovie.release_date)
          : new Date(),
        originalLanguage: tmdbMovie.original_language,
        adult: tmdbMovie.adult || false,
        genreIds: tmdbMovie.genres.map((genre) => genre.id) || [],
        status,
        isSynced: true,
      });
    }

    return movie;
  }

  async syncPopularMovies(
    page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    const tmdbResponse = await this.tmdbService.getPopularMovies(page);

    const movies: Movie[] = [];
    const movieIds: number[] = [];

    for (const tmdbMovie of tmdbResponse.results) {
      try {
        const movie = await this.syncFromTmdb(
          tmdbMovie.id,
          EMovieStatus.POPULAR,
        );
        movies.push(movie);
        movieIds.push(tmdbMovie.id);
      } catch (error) {
        console.error(`Failed to sync movie ${tmdbMovie.id}:`, error);
      }
    }

    return {
      movies,
      total: tmdbResponse.total_results || 0,
    };
  }

  async syncNowPlayingMovies(
    page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    const tmdbResponse = await this.tmdbService.getNowPlayingMovies(page);

    const movies: Movie[] = [];

    for (const tmdbMovie of tmdbResponse.results) {
      try {
        const movie = await this.syncFromTmdb(
          tmdbMovie.id,
          EMovieStatus.NOW_PLAYING,
        );
        movies.push(movie);
      } catch (error) {
        console.error(`Failed to sync movie ${tmdbMovie.id}:`, error);
      }
    }

    return {
      movies,
      total: tmdbResponse.total_results || 0,
    };
  }

  async syncTopRatedMovies(
    page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    const tmdbResponse = await this.tmdbService.getTopRatedMovies(page);

    const movies: Movie[] = [];

    for (const tmdbMovie of tmdbResponse.results) {
      try {
        const movie = await this.syncFromTmdb(
          tmdbMovie.id,
          EMovieStatus.TOP_RATED,
        );
        movies.push(movie);
      } catch (error) {
        console.error(`Failed to sync movie ${tmdbMovie.id}:`, error);
      }
    }

    return {
      movies,
      total: tmdbResponse.total_results || 0,
    };
  }

  async syncUpcomingMovies(
    page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    const tmdbResponse = await this.tmdbService.getUpcomingMovies(page);

    const movies: Movie[] = [];

    for (const tmdbMovie of tmdbResponse.results) {
      try {
        const movie = await this.syncFromTmdb(
          tmdbMovie.id,
          EMovieStatus.UPCOMING,
        );
        movies.push(movie);
      } catch (error) {
        console.error(`Failed to sync movie ${tmdbMovie.id}:`, error);
      }
    }

    return {
      movies,
      total: tmdbResponse.total_results || 0,
    };
  }

  async searchMovies(
    query: string,
    page: number = 1,
  ): Promise<{ movies: Movie[]; total: number }> {
    const tmdbResponse = await this.tmdbService.searchMovies(query, page);

    const movies: Movie[] = [];

    for (const tmdbMovie of tmdbResponse.results) {
      try {
        const movie = await this.syncFromTmdb(tmdbMovie.id);
        movies.push(movie);
      } catch (error) {
        console.error(`Failed to sync movie ${tmdbMovie.id}:`, error);
      }
    }

    return {
      movies,
      total: tmdbResponse.total_results || 0,
    };
  }

  async getGenres(): Promise<Genre[]> {
    return this.genreService.findAll();
  }

  async getMoviesByGenre(
    genreName: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{ movies: Movie[]; total: number }> {
    const genreResult = await this.genreService.getMoviesByGenre(
      genreName,
      page,
      limit,
    );

    const moviesWithAvgRating = genreResult.movies.map((movie: Movie) => ({
      ...movie,
      averageRating: this.calculateAverageRating(movie.ratings || []),
    }));

    return {
      movies: moviesWithAvgRating,
      total: genreResult.total,
    };
  }

  async findMovieById(id: string): Promise<Movie | null> {
    return this.movieRepository.findOne({
      where: { id },
      relations: ['genres', 'ratings', 'watchlists'],
    });
  }

  async findMovieByTmdbId(tmdbId: number): Promise<Movie | null> {
    return this.movieRepository.findOne({
      where: { tmdbId },
      relations: ['genres', 'ratings', 'watchlists'],
    });
  }

  async findMovies(options: IFindOptions = {}): Promise<[Movie[], number]> {
    const { where, order, skip, take, relations } = options;
    return this.movieRepository.findAndCount({
      where: where as FindOptionsWhere<Movie>,
      order: { createdAt: 'DESC', ...order },
      skip,
      take,
      relations,
    });
  }

  async createMovie(movieData: Partial<Movie>): Promise<Movie> {
    const movie = this.movieRepository.create(movieData);
    return this.movieRepository.save(movie);
  }

  async updateMovie(
    id: string,
    movieData: Partial<Movie>,
  ): Promise<Movie | null> {
    await this.movieRepository.update(id, movieData);
    return this.findMovieById(id);
  }

  async deleteMovie(id: string): Promise<void> {
    await this.movieRepository.delete(id);
  }

  private calculateAverageRating(ratings: Rating[]): number {
    if (!ratings || ratings.length === 0) return 0;

    const total = ratings.reduce((sum, rating) => sum + rating.value, 0);
    return Number((total / ratings.length).toFixed(1));
  }

  async getMovieStats(): Promise<any> {
    const totalMovies = await this.movieRepository.count();
    const totalGenres = await this.genreService
      .findAll()
      .then((genres) => genres.length);

    const avgRatingResult = await this.ratingRepository
      .createQueryBuilder('rating')
      .select('AVG(rating.value)', 'average')
      .getRawOne<{ average: string }>();

    return {
      totalMovies,
      totalGenres,
      averageRating: parseFloat(avgRatingResult?.average || '0').toFixed(2),
    };
  }
}
