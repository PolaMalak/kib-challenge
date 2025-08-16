import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CacheModule, CACHE_MANAGER } from '@nestjs/cache-manager';
import { MovieService } from '../../../src/movie/movie.service';
import { Movie } from '../../../src/entities/movie.entity';
import { Genre } from '../../../src/entities/genre.entity';
import { Rating } from '../../../src/entities/rating.entity';
import { Watchlist } from '../../../src/entities/watchlist.entity';
import { TmdbService } from '../../../src/tmdb/tmdb.service';
import { DatabaseService } from '../../../src/database/database.service';
import { CacheService } from '../../../src/cache/cache.service';
import { GenreService } from '../../../src/genre/genre.service';
import { CreateMovieDto } from '../../../src/dto/movie.dto';
import { EMovieStatus } from '../../../src/types/enums/movie-status.enum';

describe('MovieService', () => {
  let service: MovieService;

  const mockMovieRepository = {
    findAndCount: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  const mockGenreRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
  };

  const mockRatingRepository = {
    find: jest.fn(),
  };

  const mockWatchlistRepository = {
    find: jest.fn(),
  };

  const mockTmdbService = {
    getMovieDetails: jest.fn(),
    transformMovieData: jest.fn(),
  };

  const mockDatabaseService = {
    syncMovieFromTmdb: jest.fn(),
    syncGenresFromTmdb: jest.fn(),
  };

  const mockCacheManager = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  };

  const mockCacheService = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    generateMovieKey: jest
      .fn()
      .mockImplementation((id: string) => `movie:${id}`),
    generateMovieTmdbKey: jest
      .fn()
      .mockImplementation((tmdbId: number) => `movie:tmdb:${tmdbId}`),
    generateMoviesListKey: jest
      .fn()
      .mockImplementation(
        (options: any) => `movies:all:${JSON.stringify(options)}`,
      ),
    generateMoviesByGenreKey: jest
      .fn()
      .mockImplementation(
        (genre: string, page: number, limit: number) =>
          `movies:genre:${genre}:${page}:${limit}`,
      ),
    generateGenresKey: jest.fn().mockReturnValue('genres:all'),
  };

  const mockGenreService = {
    findAll: jest.fn(),
    syncFromTmdb: jest.fn(),
    getMoviesByGenre: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [CacheModule.register()],
      providers: [
        MovieService,
        {
          provide: getRepositoryToken(Movie),
          useValue: mockMovieRepository,
        },
        {
          provide: getRepositoryToken(Genre),
          useValue: mockGenreRepository,
        },
        {
          provide: getRepositoryToken(Rating),
          useValue: mockRatingRepository,
        },
        {
          provide: getRepositoryToken(Watchlist),
          useValue: mockWatchlistRepository,
        },
        {
          provide: TmdbService,
          useValue: mockTmdbService,
        },
        {
          provide: DatabaseService,
          useValue: mockDatabaseService,
        },
        {
          provide: CACHE_MANAGER,
          useValue: mockCacheManager,
        },
        {
          provide: CacheService,
          useValue: mockCacheService,
        },
        {
          provide: GenreService,
          useValue: mockGenreService,
        },
      ],
    }).compile();

    service = module.get<MovieService>(MovieService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new movie', async () => {
      const createMovieDto: CreateMovieDto = {
        tmdbId: 1,
        title: 'Test Movie',
        status: EMovieStatus.POPULAR,
      };

      const tmdbMovie = {
        id: 1,
        title: 'Test Movie',
        overview: 'Test Overview',
        release_date: '2023-01-01',
        poster_path: '/test.jpg',
        backdrop_path: '/backdrop.jpg',
        original_language: 'en',
        original_title: 'Test Movie',
        popularity: 100,
        vote_average: 8.5,
        vote_count: 1000,
        genres: [{ id: 1, name: 'Action' }],
      };

      const movie = {
        id: '1',
        tmdbId: 1,
        title: 'Test Movie',
        overview: 'Test Overview',
        releaseDate: new Date('2023-01-01'),
        posterPath: '/test.jpg',
        backdropPath: '/backdrop.jpg',
        originalLanguage: 'en',
        originalTitle: 'Test Movie',
        popularity: 100,
        voteAverage: 8.5,
        voteCount: 1000,
        status: 'POPULAR',
        genres: [],
        ratings: [],
        watchlists: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCacheService.get.mockResolvedValue(null);
      mockMovieRepository.findOne.mockResolvedValue(null);
      mockTmdbService.getMovieDetails.mockResolvedValue(tmdbMovie);
      mockTmdbService.transformMovieData.mockReturnValue({
        title: 'Test Movie',
        overview: 'Test Overview',
        releaseDate: new Date('2023-01-01'),
        posterPath: '/test.jpg',
        backdropPath: '/backdrop.jpg',
        originalLanguage: 'en',
        originalTitle: 'Test Movie',
        popularity: 100,
        voteAverage: 8.5,
        voteCount: 1000,
      });
      mockMovieRepository.create.mockReturnValue(movie);
      mockMovieRepository.save.mockResolvedValue(movie);

      const result = await service.create(createMovieDto);

      expect(result).toEqual(movie);
      expect(mockCacheService.get).toHaveBeenCalledWith('movie:tmdb:1');
      expect(mockMovieRepository.findOne).toHaveBeenCalledWith({
        where: { tmdbId: 1 },
      });
      expect(mockTmdbService.getMovieDetails).toHaveBeenCalledWith(1);
      expect(mockMovieRepository.create).toHaveBeenCalledWith({
        ...createMovieDto,
        ...mockTmdbService.transformMovieData(tmdbMovie, createMovieDto.status),
      });
      expect(mockMovieRepository.save).toHaveBeenCalledWith(movie);
      expect(mockCacheService.set).toHaveBeenCalledWith(
        'movie:tmdb:1',
        movie,
        3600,
      );
    });

    it('should throw error if movie already exists', async () => {
      const createMovieDto: CreateMovieDto = {
        tmdbId: 1,
        title: 'Test Movie',
        status: EMovieStatus.POPULAR,
      };

      mockCacheManager.get.mockResolvedValue(null);
      mockMovieRepository.findOne.mockResolvedValue({ id: '1', tmdbId: 1 });

      await expect(service.create(createMovieDto)).rejects.toThrow(
        'Movie already exists',
      );
    });
  });

  describe('findAll', () => {
    it('should return all movies with pagination', async () => {
      const queryDto = {
        page: 1,
        limit: 20,
      };

      const movies = [
        {
          id: '1',
          tmdbId: 1,
          title: 'Test Movie 1',
          overview: 'Test Overview 1',
          releaseDate: new Date('2023-01-01'),
          posterPath: '/test1.jpg',
          backdropPath: '/backdrop1.jpg',
          originalLanguage: 'en',
          originalTitle: 'Test Movie 1',
          popularity: 100,
          voteAverage: 8.5,
          voteCount: 1000,
          status: 'POPULAR',
          genres: [],
          ratings: [],
          watchlists: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const total = 1;

      mockCacheService.get.mockResolvedValue(null);
      mockMovieRepository.findAndCount.mockResolvedValue([movies, total]);

      const result = await service.findAll(queryDto);

      expect(result).toEqual({
        movies: [
          {
            ...movies[0],
            averageRating: 0,
          },
        ],
        total,
        page: 1,
        limit: 20,
      });
      expect(mockCacheService.get).toHaveBeenCalledWith(
        'movies:all:{"page":1,"limit":20}',
      );
      expect(mockCacheService.set).toHaveBeenCalledWith(
        'movies:all:{"page":1,"limit":20}',
        {
          movies: [
            {
              ...movies[0],
              averageRating: 0,
            },
          ],
          total,
          page: 1,
          limit: 20,
        },
        1800,
      );
    });
  });

  describe('findOne', () => {
    it('should return a movie by id', async () => {
      const movie = {
        id: '1',
        tmdbId: 1,
        title: 'Test Movie',
        overview: 'Test Overview',
        releaseDate: new Date('2023-01-01'),
        posterPath: '/test.jpg',
        backdropPath: '/backdrop.jpg',
        originalLanguage: 'en',
        originalTitle: 'Test Movie',
        popularity: 100,
        voteAverage: 8.5,
        voteCount: 1000,
        status: 'POPULAR',
        genres: [],
        ratings: [],
        watchlists: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCacheService.get.mockResolvedValue(null);
      mockMovieRepository.findOne.mockResolvedValue(movie);

      const result = await service.findOne('1');

      expect(result).toEqual({
        ...movie,
        averageRating: 0,
      });
      expect(mockCacheService.get).toHaveBeenCalledWith('movie:tmdb:1');
    });

    it('should throw error if movie not found', async () => {
      mockCacheManager.get.mockResolvedValue(null);
      mockMovieRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('1')).rejects.toThrow(
        'Movie with ID 1 not found',
      );
    });
  });

  describe('update', () => {
    it('should update a movie', async () => {
      const movie = {
        id: '1',
        tmdbId: 1,
        title: 'Test Movie',
        overview: 'Test Overview',
        releaseDate: new Date('2023-01-01'),
        posterPath: '/test.jpg',
        backdropPath: '/backdrop.jpg',
        originalLanguage: 'en',
        originalTitle: 'Test Movie',
        popularity: 100,
        voteAverage: 8.5,
        voteCount: 1000,
        status: 'POPULAR',
        genres: [],
        ratings: [],
        watchlists: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updateMovieDto = {
        title: 'Updated Movie',
      };

      mockCacheService.get.mockResolvedValue(null);
      mockMovieRepository.findOne.mockResolvedValue(movie);
      mockMovieRepository.save.mockResolvedValue({
        ...movie,
        ...updateMovieDto,
      });

      const result = await service.update('1', updateMovieDto);

      expect(result).toEqual({ ...movie, ...updateMovieDto });
      expect(mockCacheService.del).toHaveBeenCalledWith('movie:tmdb:1');
    });
  });

  describe('remove', () => {
    it('should remove a movie', async () => {
      const movie = {
        id: '1',
        tmdbId: 1,
        title: 'Test Movie',
        overview: 'Test Overview',
        releaseDate: new Date('2023-01-01'),
        posterPath: '/test.jpg',
        backdropPath: '/backdrop.jpg',
        originalLanguage: 'en',
        originalTitle: 'Test Movie',
        popularity: 100,
        voteAverage: 8.5,
        voteCount: 1000,
        status: 'POPULAR',
        genres: [],
        ratings: [],
        watchlists: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCacheService.get.mockResolvedValue(null);
      mockMovieRepository.findOne.mockResolvedValue(movie);
      mockMovieRepository.remove.mockResolvedValue(movie);

      await service.remove('1');

      expect(mockMovieRepository.remove).toHaveBeenCalledWith({
        ...movie,
        averageRating: 0,
      });
      expect(mockCacheService.del).toHaveBeenCalledWith('movie:1');
      expect(mockCacheService.del).toHaveBeenCalledWith('movie:tmdb:1');
    });
  });

  describe('getGenres', () => {
    it('should return all genres', async () => {
      const genres = [
        { id: '1', name: 'Action', movies: [] },
        { id: '2', name: 'Comedy', movies: [] },
      ];

      mockCacheService.get.mockResolvedValue(null);
      mockGenreRepository.find.mockResolvedValue(genres);
      mockGenreService.findAll.mockResolvedValue(genres);

      const result = await service.getGenres();

      expect(result).toEqual(genres);
    });
  });

  describe('getMoviesByGenre', () => {
    it('should return movies by genre', async () => {
      const genre = {
        id: '1',
        name: 'Action',
        movies: [],
      };

      const movies = [
        {
          id: '1',
          tmdbId: 1,
          title: 'Action Movie',
          overview: 'Action Overview',
          releaseDate: new Date('2023-01-01'),
          posterPath: '/action.jpg',
          backdropPath: '/backdrop.jpg',
          originalLanguage: 'en',
          originalTitle: 'Action Movie',
          popularity: 100,
          voteAverage: 8.5,
          voteCount: 1000,
          status: 'POPULAR',
          genres: [genre],
          ratings: [],
          watchlists: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const total = 1;

      mockCacheService.get.mockResolvedValue(null);
      mockGenreRepository.findOne.mockResolvedValue(genre);
      mockMovieRepository.findAndCount.mockResolvedValue([movies, total]);
      mockGenreService.getMoviesByGenre.mockResolvedValue({
        movies,
        total,
      });

      const result = await service.getMoviesByGenre('Action', 1, 20);

      expect(result).toEqual({
        movies: [
          {
            ...movies[0],
            averageRating: 0,
          },
        ],
        total,
      });
      expect(mockCacheService.get).toHaveBeenCalledWith('movie:tmdb:1');
    });

    it('should throw error if genre not found', async () => {
      mockCacheManager.get.mockResolvedValue(null);
      mockGenreRepository.findOne.mockResolvedValue(null);
      mockGenreService.getMoviesByGenre.mockRejectedValue(
        new Error('Genre NonExistent not found'),
      );

      await expect(service.getMoviesByGenre('NonExistent')).rejects.toThrow(
        'Genre NonExistent not found',
      );
    });
  });
});
