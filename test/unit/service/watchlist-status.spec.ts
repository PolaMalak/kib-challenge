import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WatchlistService } from '../../../src/watchlist/watchlist.service';
import { Watchlist } from '../../../src/entities/watchlist.entity';
import { Movie } from '../../../src/entities/movie.entity';
import { User } from '../../../src/entities/user.entity';
import { EWatchlistStatus } from '../../../src/types/enums/watchlist-status.enum';

describe('WatchlistService - Status Filtering', () => {
  let service: WatchlistService;
  let watchlistRepository: any;
  let movieRepository: any;
  let userRepository: any;

  const mockUser = {
    id: 'user-1',
    email: 'test@example.com',
    username: 'testuser',
  };

  const mockMovie1 = {
    id: 'movie-1',
    title: 'Movie 1',
    tmdbId: 1,
  };

  const mockMovie2 = {
    id: 'movie-2',
    title: 'Movie 2',
    tmdbId: 2,
  };

  const mockMovie3 = {
    id: 'movie-3',
    title: 'Movie 3',
    tmdbId: 3,
  };

  const mockWatchlistItems = [
    {
      id: 'watchlist-1',
      userId: 'user-1',
      movie: mockMovie1,
      status: EWatchlistStatus.WANT_TO_WATCH,
      notes: 'Want to watch this',
      personalRating: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'watchlist-2',
      userId: 'user-1',
      movie: mockMovie2,
      status: EWatchlistStatus.WATCHING,
      notes: 'Currently watching',
      personalRating: 7,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'watchlist-3',
      userId: 'user-1',
      movie: mockMovie3,
      status: EWatchlistStatus.WATCHED,
      notes: 'Already watched',
      personalRating: 9,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WatchlistService,
        {
          provide: getRepositoryToken(Watchlist),
          useValue: {
            findAndCount: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            remove: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Movie),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<WatchlistService>(WatchlistService);
    watchlistRepository = module.get(getRepositoryToken(Watchlist));
    movieRepository = module.get(getRepositoryToken(Movie));
    userRepository = module.get(getRepositoryToken(User));
  });

  describe('getUserWatchlist - Status Filtering', () => {
    it('should return all watchlist items when no status is provided', async () => {
      watchlistRepository.findAndCount.mockResolvedValue([
        mockWatchlistItems,
        3,
      ]);

      const result = await service.getUserWatchlist('user-1', 1, 20);

      expect(result).toEqual({
        watchlist: mockWatchlistItems,
        total: 3,
      });
      expect(watchlistRepository.findAndCount).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        relations: ['movie'],
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
    });

    it('should filter watchlist items by status - WANT_TO_WATCH', async () => {
      const filteredItems = mockWatchlistItems.filter(
        (item) => item.status === EWatchlistStatus.WANT_TO_WATCH,
      );

      watchlistRepository.findAndCount.mockResolvedValue([filteredItems, 1]);

      const result = await service.getUserWatchlist(
        'user-1',
        1,
        20,
        EWatchlistStatus.WANT_TO_WATCH,
      );

      expect(result).toEqual({
        watchlist: filteredItems,
        total: 1,
      });
      expect(watchlistRepository.findAndCount).toHaveBeenCalledWith({
        where: { userId: 'user-1', status: EWatchlistStatus.WANT_TO_WATCH },
        relations: ['movie'],
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
    });

    it('should filter watchlist items by status - WATCHING', async () => {
      const filteredItems = mockWatchlistItems.filter(
        (item) => item.status === EWatchlistStatus.WATCHING,
      );

      watchlistRepository.findAndCount.mockResolvedValue([filteredItems, 1]);

      const result = await service.getUserWatchlist(
        'user-1',
        1,
        20,
        EWatchlistStatus.WATCHING,
      );

      expect(result).toEqual({
        watchlist: filteredItems,
        total: 1,
      });
      expect(watchlistRepository.findAndCount).toHaveBeenCalledWith({
        where: { userId: 'user-1', status: EWatchlistStatus.WATCHING },
        relations: ['movie'],
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
    });

    it('should filter watchlist items by status - WATCHED', async () => {
      const filteredItems = mockWatchlistItems.filter(
        (item) => item.status === EWatchlistStatus.WATCHED,
      );

      watchlistRepository.findAndCount.mockResolvedValue([filteredItems, 1]);

      const result = await service.getUserWatchlist(
        'user-1',
        1,
        20,
        EWatchlistStatus.WATCHED,
      );

      expect(result).toEqual({
        watchlist: filteredItems,
        total: 1,
      });
      expect(watchlistRepository.findAndCount).toHaveBeenCalledWith({
        where: { userId: 'user-1', status: EWatchlistStatus.WATCHED },
        relations: ['movie'],
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
    });

    it('should handle pagination with status filtering', async () => {
      const filteredItems = mockWatchlistItems.slice(0, 1); // First item only

      watchlistRepository.findAndCount.mockResolvedValue([filteredItems, 2]);

      const result = await service.getUserWatchlist(
        'user-1',
        1,
        1,
        EWatchlistStatus.WANT_TO_WATCH,
      );

      expect(result).toEqual({
        watchlist: filteredItems,
        total: 2,
      });
      expect(watchlistRepository.findAndCount).toHaveBeenCalledWith({
        where: { userId: 'user-1', status: EWatchlistStatus.WANT_TO_WATCH },
        relations: ['movie'],
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 1,
      });
    });

    it('should return empty array when no items match the status filter', async () => {
      watchlistRepository.findAndCount.mockResolvedValue([[], 0]);

      const result = await service.getUserWatchlist(
        'user-1',
        1,
        20,
        'nonexistent_status' as any,
      );

      expect(result).toEqual({
        watchlist: [],
        total: 0,
      });
      expect(watchlistRepository.findAndCount).toHaveBeenCalledWith({
        where: { userId: 'user-1', status: 'nonexistent_status' },
        relations: ['movie'],
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
    });

    it('should handle undefined status parameter', async () => {
      watchlistRepository.findAndCount.mockResolvedValue([
        mockWatchlistItems,
        3,
      ]);

      const result = await service.getUserWatchlist('user-1', 1, 20, undefined);

      expect(result).toEqual({
        watchlist: mockWatchlistItems,
        total: 3,
      });
      expect(watchlistRepository.findAndCount).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        relations: ['movie'],
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
    });
  });
});
