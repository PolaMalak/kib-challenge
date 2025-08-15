import { Test, TestingModule } from '@nestjs/testing';
import { WatchlistController } from '../../../src/watchlist/watchlist.controller';
import { WatchlistService } from '../../../src/watchlist/watchlist.service';
import { UpdateWatchlistDto } from '../../../src/dto/watchlist.dto';
import { EWatchlistStatus } from '../../../src/types/enums/watchlist-status.enum';

describe('WatchlistController - Update Functionality', () => {
  let controller: WatchlistController;
  let service: WatchlistService;

  const mockWatchlistService = {
    getUserWatchlistForMovie: jest.fn(),
    update: jest.fn(),
  };

  const mockRequestUser = {
    user: {
      userId: 'user-1',
    },
  };

  const mockWatchlist = {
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
  };

  const updateDto: UpdateWatchlistDto = {
    status: EWatchlistStatus.WATCHING,
    notes: 'Currently watching this movie',
    personalRating: 8,
  };

  const updatedWatchlist = {
    ...mockWatchlist,
    ...updateDto,
    updatedAt: new Date(),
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

  describe('updateWatchlist', () => {
    it('should successfully update a watchlist item', async () => {
      mockWatchlistService.getUserWatchlistForMovie.mockResolvedValue(
        mockWatchlist,
      );
      mockWatchlistService.update.mockResolvedValue(updatedWatchlist);

      const result = await controller.updateWatchlist(
        mockRequestUser as any,
        'movie-1',
        updateDto,
      );

      expect(result).toEqual(updatedWatchlist);
      expect(service.getUserWatchlistForMovie).toHaveBeenCalledWith(
        'user-1',
        'movie-1',
      );
      expect(service.update).toHaveBeenCalledWith('watchlist-1', updateDto);
    });

    it('should throw NotFoundException when watchlist item not found', async () => {
      mockWatchlistService.getUserWatchlistForMovie.mockResolvedValue(null);

      await expect(
        controller.updateWatchlist(
          mockRequestUser as any,
          'nonexistent-movie',
          updateDto,
        ),
      ).rejects.toThrow("Movie not found in user's watchlist");
    });

    it('should update only status field', async () => {
      const statusOnlyDto: UpdateWatchlistDto = {
        status: EWatchlistStatus.WATCHED,
      };

      const statusUpdatedWatchlist = {
        ...mockWatchlist,
        status: EWatchlistStatus.WATCHED,
        updatedAt: new Date(),
      };

      mockWatchlistService.getUserWatchlistForMovie.mockResolvedValue(
        mockWatchlist,
      );
      mockWatchlistService.update.mockResolvedValue(statusUpdatedWatchlist);

      const result = await controller.updateWatchlist(
        mockRequestUser as any,
        'movie-1',
        statusOnlyDto,
      );

      expect(result).toEqual(statusUpdatedWatchlist);
      expect(service.update).toHaveBeenCalledWith('watchlist-1', statusOnlyDto);
    });

    it('should update only notes field', async () => {
      const notesOnlyDto: UpdateWatchlistDto = {
        notes: 'Updated notes',
      };

      const notesUpdatedWatchlist = {
        ...mockWatchlist,
        notes: 'Updated notes',
        updatedAt: new Date(),
      };

      mockWatchlistService.getUserWatchlistForMovie.mockResolvedValue(
        mockWatchlist,
      );
      mockWatchlistService.update.mockResolvedValue(notesUpdatedWatchlist);

      const result = await controller.updateWatchlist(
        mockRequestUser as any,
        'movie-1',
        notesOnlyDto,
      );

      expect(result).toEqual(notesUpdatedWatchlist);
      expect(service.update).toHaveBeenCalledWith('watchlist-1', notesOnlyDto);
    });

    it('should update only personalRating field', async () => {
      const ratingOnlyDto: UpdateWatchlistDto = {
        personalRating: 9,
      };

      const ratingUpdatedWatchlist = {
        ...mockWatchlist,
        personalRating: 9,
        updatedAt: new Date(),
      };

      mockWatchlistService.getUserWatchlistForMovie.mockResolvedValue(
        mockWatchlist,
      );
      mockWatchlistService.update.mockResolvedValue(ratingUpdatedWatchlist);

      const result = await controller.updateWatchlist(
        mockRequestUser as any,
        'movie-1',
        ratingOnlyDto,
      );

      expect(result).toEqual(ratingUpdatedWatchlist);
      expect(service.update).toHaveBeenCalledWith('watchlist-1', ratingOnlyDto);
    });

    it('should handle empty update DTO', async () => {
      const emptyDto: UpdateWatchlistDto = {};

      mockWatchlistService.getUserWatchlistForMovie.mockResolvedValue(
        mockWatchlist,
      );
      mockWatchlistService.update.mockResolvedValue(mockWatchlist);

      const result = await controller.updateWatchlist(
        mockRequestUser as any,
        'movie-1',
        emptyDto,
      );

      expect(result).toEqual(mockWatchlist);
      expect(service.update).toHaveBeenCalledWith('watchlist-1', emptyDto);
    });

    it('should preserve user authorization', async () => {
      mockWatchlistService.getUserWatchlistForMovie.mockResolvedValue(
        mockWatchlist,
      );
      mockWatchlistService.update.mockResolvedValue(updatedWatchlist);

      await controller.updateWatchlist(
        mockRequestUser as any,
        'movie-1',
        updateDto,
      );

      // Verify that the service was called with the correct user ID
      expect(service.getUserWatchlistForMovie).toHaveBeenCalledWith(
        'user-1',
        'movie-1',
      );
    });

    it('should handle different movie IDs', async () => {
      mockWatchlistService.getUserWatchlistForMovie.mockResolvedValue(
        mockWatchlist,
      );
      mockWatchlistService.update.mockResolvedValue(updatedWatchlist);

      await controller.updateWatchlist(
        mockRequestUser as any,
        'movie-2',
        updateDto,
      );

      expect(service.getUserWatchlistForMovie).toHaveBeenCalledWith(
        'user-1',
        'movie-2',
      );
      expect(service.update).toHaveBeenCalledWith('watchlist-1', updateDto);
    });
  });
});
