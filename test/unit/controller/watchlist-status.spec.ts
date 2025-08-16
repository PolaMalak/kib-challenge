import { Test, TestingModule } from '@nestjs/testing';
import { WatchlistController } from '../../../src/watchlist/watchlist.controller';
import { WatchlistService } from '../../../src/watchlist/watchlist.service';
import { EWatchlistStatus } from '../../../src/types/enums/watchlist-status.enum';

describe('WatchlistController - Status Filtering', () => {
  let controller: WatchlistController;
  let service: WatchlistService;

  const mockWatchlistService = {
    getUserWatchlist: jest.fn(),
  };

  const mockRequestUser = {
    user: {
      userId: 'user-1',
    },
  };

  const mockWatchlistResponse = {
    watchlist: [
      {
        id: 'watchlist-1',
        userId: 'user-1',
        movie: {
          id: 'movie-1',
          title: 'Test Movie',
        },
        status: EWatchlistStatus.WANT_TO_WATCH,
        notes: 'Want to watch this',
        personalRating: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
    total: 1,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WatchlistController],
      providers: [
        {
          provide: WatchlistService,
          useValue: mockWatchlistService,
        },
      ],
    }).compile();

    controller = module.get<WatchlistController>(WatchlistController);
    service = module.get<WatchlistService>(WatchlistService);
  });

  describe('getUserWatchlist - Status Filtering', () => {
    it('should return all watchlist items when no status is provided', async () => {
      mockWatchlistService.getUserWatchlist.mockResolvedValue(
        mockWatchlistResponse,
      );

      const result = await controller.getUserWatchlist(
        mockRequestUser as any,
        1,
        20,
      );

      expect(result).toEqual(mockWatchlistResponse);
      expect(service.getUserWatchlist).toHaveBeenCalledWith(
        'user-1',
        1,
        20,
        undefined,
      );
    });

    it('should filter watchlist items by status - WANT_TO_WATCH', async () => {
      mockWatchlistService.getUserWatchlist.mockResolvedValue(
        mockWatchlistResponse,
      );

      const result = await controller.getUserWatchlist(
        mockRequestUser as any,
        1,
        20,
        'want_to_watch',
      );

      expect(result).toEqual(mockWatchlistResponse);
      expect(service.getUserWatchlist).toHaveBeenCalledWith(
        'user-1',
        1,
        20,
        EWatchlistStatus.WANT_TO_WATCH,
      );
    });

    it('should filter watchlist items by status - WATCHING', async () => {
      mockWatchlistService.getUserWatchlist.mockResolvedValue(
        mockWatchlistResponse,
      );

      const result = await controller.getUserWatchlist(
        mockRequestUser as any,
        1,
        20,
        'watching',
      );

      expect(result).toEqual(mockWatchlistResponse);
      expect(service.getUserWatchlist).toHaveBeenCalledWith(
        'user-1',
        1,
        20,
        EWatchlistStatus.WATCHING,
      );
    });

    it('should filter watchlist items by status - WATCHED', async () => {
      mockWatchlistService.getUserWatchlist.mockResolvedValue(
        mockWatchlistResponse,
      );

      const result = await controller.getUserWatchlist(
        mockRequestUser as any,
        1,
        20,
        'watched',
      );

      expect(result).toEqual(mockWatchlistResponse);
      expect(service.getUserWatchlist).toHaveBeenCalledWith(
        'user-1',
        1,
        20,
        EWatchlistStatus.WATCHED,
      );
    });

    it('should handle pagination parameters with status filter', async () => {
      mockWatchlistService.getUserWatchlist.mockResolvedValue(
        mockWatchlistResponse,
      );

      const result = await controller.getUserWatchlist(
        mockRequestUser as any,
        2,
        10,
        'want_to_watch',
      );

      expect(result).toEqual(mockWatchlistResponse);
      expect(service.getUserWatchlist).toHaveBeenCalledWith(
        'user-1',
        2,
        10,
        EWatchlistStatus.WANT_TO_WATCH,
      );
    });

    it('should handle empty status parameter', async () => {
      mockWatchlistService.getUserWatchlist.mockResolvedValue(
        mockWatchlistResponse,
      );

      const result = await controller.getUserWatchlist(
        mockRequestUser as any,
        1,
        20,
        '',
      );

      expect(result).toEqual(mockWatchlistResponse);
      expect(service.getUserWatchlist).toHaveBeenCalledWith(
        'user-1',
        1,
        20,
        undefined,
      );
    });

    it('should handle undefined status parameter', async () => {
      mockWatchlistService.getUserWatchlist.mockResolvedValue(
        mockWatchlistResponse,
      );

      const result = await controller.getUserWatchlist(
        mockRequestUser as any,
        1,
        20,
        undefined,
      );

      expect(result).toEqual(mockWatchlistResponse);
      expect(service.getUserWatchlist).toHaveBeenCalledWith(
        'user-1',
        1,
        20,
        undefined,
      );
    });
  });
});
