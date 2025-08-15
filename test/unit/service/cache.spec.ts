import { Test, TestingModule } from '@nestjs/testing';
import { CacheService } from '../../../src/cache/cache.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

describe('CacheService', () => {
  let service: CacheService;

  const mockCacheManager = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CacheService,
        {
          provide: CACHE_MANAGER,
          useValue: mockCacheManager,
        },
      ],
    }).compile();

    service = module.get<CacheService>(CacheService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('get', () => {
    it('should get value from cache', async () => {
      const key = 'test-key';
      const value = 'test-value';

      mockCacheManager.get.mockResolvedValue(value);

      const result = await service.get<string>(key);

      expect(result).toBe(value);
      expect(mockCacheManager.get).toHaveBeenCalledWith(key);
    });

    it('should return undefined if key not found', async () => {
      const key = 'test-key';

      mockCacheManager.get.mockResolvedValue(undefined);

      const result = await service.get<string>(key);

      expect(result).toBeUndefined();
      expect(mockCacheManager.get).toHaveBeenCalledWith(key);
    });
  });

  describe('set', () => {
    it('should set value in cache', async () => {
      const key = 'test-key';
      const value = 'test-value';
      const ttl = 300;

      await service.set(key, value, ttl);

      expect(mockCacheManager.set).toHaveBeenCalledWith(key, value, ttl);
    });

    it('should set value in cache without ttl', async () => {
      const key = 'test-key';
      const value = 'test-value';

      await service.set(key, value);

      expect(mockCacheManager.set).toHaveBeenCalledWith(key, value, undefined);
    });
  });

  describe('del', () => {
    it('should delete key from cache', async () => {
      const key = 'test-key';

      await service.del(key);

      expect(mockCacheManager.del).toHaveBeenCalledWith(key);
    });
  });

  describe('generateMovieKey', () => {
    it('should generate movie key', () => {
      const movieId = '123';
      const expectedKey = `movie:${movieId}`;

      const result = service.generateMovieKey(movieId);

      expect(result).toBe(expectedKey);
    });
  });

  describe('generateMovieTmdbKey', () => {
    it('should generate movie tmdb key', () => {
      const tmdbId = 550;
      const expectedKey = `movie:tmdb:${tmdbId}`;

      const result = service.generateMovieTmdbKey(tmdbId);

      expect(result).toBe(expectedKey);
    });
  });

  describe('generateMoviesListKey', () => {
    it('should generate movies list key with all options', () => {
      const options = {
        search: 'action',
        genre: 'drama',
        language: 'en',
        minRating: 7,
        maxRating: 9,
        year: 2023,
        status: 'released',
        page: 1,
        limit: 20,
      };
      const expectedKey = 'movies:all:action:drama:en:7:9:2023:released:1:20';

      const result = service.generateMoviesListKey(options);

      expect(result).toBe(expectedKey);
    });
  });

  describe('generateMoviesByGenreKey', () => {
    it('should generate movies by genre key', () => {
      const genreName = 'action';
      const page = 1;
      const limit = 20;
      const expectedKey = `movies:genre:${genreName}:${page}:${limit}`;

      const result = service.generateMoviesByGenreKey(genreName, page, limit);

      expect(result).toBe(expectedKey);
    });
  });

  describe('generateGenresKey', () => {
    it('should generate genres key', () => {
      const expectedKey = 'genres:all';

      const result = service.generateGenresKey();

      expect(result).toBe(expectedKey);
    });
  });
});
