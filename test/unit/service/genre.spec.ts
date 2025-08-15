import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { GenreService } from '../../../src/genre/genre.service';
import { Genre } from '../../../src/entities/genre.entity';
import { TmdbService } from '../../../src/tmdb/tmdb.service';
import { CacheService } from '../../../src/cache/cache.service';
import { ITmdbGenreDetails } from '../../../src/types/interfaces/tmdb-genre.interface';

describe('GenreService', () => {
  let service: GenreService;

  const mockGenreRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    manager: {
      createQueryBuilder: jest.fn(),
    },
  };

  const mockTmdbService = {};

  const mockCacheService = {
    generateGenresKey: jest.fn().mockReturnValue('genres:all'),
    generateMoviesByGenreKey: jest
      .fn()
      .mockReturnValue('movies:genre:test:1:20'),
    get: jest.fn(),
    set: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GenreService,
        {
          provide: getRepositoryToken(Genre),
          useValue: mockGenreRepository,
        },
        {
          provide: TmdbService,
          useValue: mockTmdbService,
        },
        {
          provide: CacheService,
          useValue: mockCacheService,
        },
      ],
    }).compile();

    service = module.get<GenreService>(GenreService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all genres from cache if available', async () => {
      const cachedGenres = [
        { id: '1', name: 'Action', movies: [] },
        { id: '2', name: 'Comedy', movies: [] },
      ];

      mockCacheService.get.mockResolvedValue(cachedGenres);

      const result = await service.findAll();

      expect(result).toEqual(cachedGenres);
      expect(mockCacheService.get).toHaveBeenCalledWith('genres:all');
    });

    it('should return all genres from database if not in cache', async () => {
      const genres = [
        { id: '1', name: 'Action', movies: [] },
        { id: '2', name: 'Comedy', movies: [] },
      ];

      mockCacheService.get.mockResolvedValue(null);
      mockGenreRepository.find.mockResolvedValue(genres);

      const result = await service.findAll();

      expect(result).toEqual(genres);
      expect(mockCacheService.get).toHaveBeenCalledWith('genres:all');
      expect(mockGenreRepository.find).toHaveBeenCalledWith({
        order: { name: 'ASC' },
      });
      expect(mockCacheService.set).toHaveBeenCalledWith(
        'genres:all',
        genres,
        3600,
      );
    });
  });

  describe('findById', () => {
    it('should return genre by id with relations', async () => {
      const genre = {
        id: '1',
        name: 'Action',
        movies: [],
      };

      mockGenreRepository.findOne.mockResolvedValue(genre);

      const result = await service.findById('1');

      expect(result).toEqual(genre);
      expect(mockGenreRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['movies'],
      });
    });
  });

  describe('findByTmdbId', () => {
    it('should return genre by tmdb id', async () => {
      const genre = {
        id: '1',
        name: 'Action',
        movies: [],
      };

      mockGenreRepository.findOne.mockResolvedValue(genre);

      const result = await service.findByTmdbId(1);

      expect(result).toEqual(genre);
      expect(mockGenreRepository.findOne).toHaveBeenCalledWith({
        where: { tmdbId: 1 },
      });
    });
  });

  describe('create', () => {
    it('should create and save a new genre', async () => {
      const genreData = {
        name: 'Action',
        tmdbId: 1,
      };

      const createdGenre = {
        id: '1',
        name: 'Action',
        tmdbId: 1,
        movies: [],
      };

      mockGenreRepository.create.mockReturnValue(createdGenre);
      mockGenreRepository.save.mockResolvedValue(createdGenre);

      const result = await service.create(genreData);

      expect(result).toEqual(createdGenre);
      expect(mockGenreRepository.create).toHaveBeenCalledWith(genreData);
      expect(mockGenreRepository.save).toHaveBeenCalledWith(createdGenre);
    });
  });

  describe('update', () => {
    it('should update and return a genre', async () => {
      const genreData = {
        name: 'Updated Action',
      };

      const updatedGenre = {
        id: '1',
        name: 'Updated Action',
        movies: [],
      };

      mockGenreRepository.update.mockResolvedValue(undefined);
      mockGenreRepository.findOne.mockResolvedValue(updatedGenre);

      const result = await service.update('1', genreData);

      expect(result).toEqual(updatedGenre);
      expect(mockGenreRepository.update).toHaveBeenCalledWith('1', genreData);
    });
  });

  describe('delete', () => {
    it('should delete a genre', async () => {
      await service.delete('1');

      expect(mockGenreRepository.delete).toHaveBeenCalledWith('1');
    });
  });

  describe('syncFromTmdb', () => {
    it('should sync genres from Tmdb and return them', async () => {
      const tmdbGenres: ITmdbGenreDetails[] = [
        { id: 1, name: 'Action' },
        { id: 2, name: 'Comedy' },
      ];

      const existingGenre = {
        id: '1',
        name: 'Old Action',
        tmdbId: 1,
        movies: [],
      };

      const newGenre = {
        id: '2',
        name: 'Comedy',
        tmdbId: 2,
        movies: [],
      };

      const where = {
        tmdbId: 2,
        name: 'Comedy',
        movieIds: [],
      };

      mockGenreRepository.findOne.mockImplementation(
        (where: { tmdbId?: number; name?: string; movieIds?: any[] }) => {
          if ((where.tmdbId as number) === 1) {
            return Promise.resolve(existingGenre);
          }
          return Promise.resolve(null);
        },
      );

      mockGenreRepository.create.mockReturnValue(newGenre);
      mockGenreRepository.save.mockImplementation((genre) =>
        Promise.resolve(genre),
      );

      const result = await service.syncFromTmdb(tmdbGenres);

      expect(result).toHaveLength(2);
      expect(mockGenreRepository.findOne).toHaveBeenCalledTimes(5);
      expect(mockGenreRepository.create).toHaveBeenCalledWith(where);
      expect(mockGenreRepository.save).toHaveBeenCalledTimes(3);
    });
  });

  describe('getMoviesByGenre', () => {
    it('should return movies by genre from cache if available', async () => {
      const cachedResult = {
        movies: [{ id: '1', title: 'Action Movie' }],
        total: 1,
      };

      mockCacheService.get.mockResolvedValue(cachedResult);

      const result = await service.getMoviesByGenre('Action', 1, 20);

      expect(result).toEqual(cachedResult);
      expect(mockCacheService.get).toHaveBeenCalledWith(
        'movies:genre:test:1:20',
      );
    });

    it('should return movies by genre from database if not in cache', async () => {
      const genre = {
        id: '1',
        name: 'Action',
        movies: [],
      };

      const movies = [
        { id: '1', title: 'Action Movie 1' },
        { id: '2', title: 'Action Movie 2' },
      ];

      mockCacheService.get.mockResolvedValue(null);
      mockGenreRepository.findOne.mockResolvedValue(genre);

      const mockQueryBuilder = {
        select: jest.fn().mockReturnThis(),
        from: jest.fn().mockReturnThis(),
        leftJoin: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([movies, 2]),
      };

      mockGenreRepository.manager.createQueryBuilder.mockReturnValue(
        mockQueryBuilder,
      );

      const result = await service.getMoviesByGenre('Action', 1, 20);

      expect(result).toEqual({
        movies,
        total: 2,
      });
      expect(mockCacheService.get).toHaveBeenCalledWith(
        'movies:genre:test:1:20',
      );
      expect(mockCacheService.set).toHaveBeenCalledWith(
        'movies:genre:test:1:20',
        { movies, total: 2 },
        1800,
      );
    });

    it('should throw error if genre not found', async () => {
      mockCacheService.get.mockResolvedValue(null);
      mockGenreRepository.findOne.mockResolvedValue(null);

      await expect(service.getMoviesByGenre('NonExistent')).rejects.toThrow(
        'Genre NonExistent not found',
      );
    });
  });
});
