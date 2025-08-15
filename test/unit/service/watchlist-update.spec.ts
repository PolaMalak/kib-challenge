import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WatchlistService } from '../../../src/watchlist/watchlist.service';
import { Watchlist } from '../../../src/entities/watchlist.entity';
import { Movie } from '../../../src/entities/movie.entity';
import { User } from '../../../src/entities/user.entity';
import { EWatchlistStatus } from '../../../src/types/enums/watchlist-status.enum';
import { UpdateWatchlistDto } from '../../../src/dto/watchlist.dto';

describe('WatchlistService - Update Functionality', () => {
  let service: WatchlistService;
  let watchlistRepository: any;
  let movieRepository: any;
  let userRepository: any;

  const mockUser = {
    id: 'user-1',
    email: 'test@example.com',
    username: 'testuser',
  };

  const mockMovie = {
    id: 'movie-1',
    title: 'Test Movie',
    tmdbId: 1,
  };

  const mockWatchlist = {
    id: 'watchlist-1',
    userId: 'user-1',
    movie: mockMovie,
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

  describe('update', () => {
    it('should successfully update a watchlist item', async () => {
      const updatedWatchlist = {
        ...mockWatchlist,
        ...updateDto,
        updatedAt: new Date(),
      };

      watchlistRepository.findOne.mockResolvedValue(mockWatchlist);
      watchlistRepository.save.mockResolvedValue(updatedWatchlist);

      const result = await service.update('watchlist-1', updateDto);

      expect(result).toEqual(updatedWatchlist);
      expect(watchlistRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'watchlist-1' },
        relations: ['movie'],
      });
      expect(watchlistRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          ...mockWatchlist,
          ...updateDto,
        }),
      );
    });

    it('should throw NotFoundException when watchlist item not found', async () => {
      watchlistRepository.findOne.mockResolvedValue(null);

      await expect(service.update('nonexistent-id', updateDto)).rejects.toThrow(
        'Watchlist item with ID nonexistent-id not found',
      );
    });

    it('should update only status field', async () => {
      const statusOnlyDto: UpdateWatchlistDto = {
        status: EWatchlistStatus.WATCHED,
      };

      const updatedWatchlist = {
        ...mockWatchlist,
        status: EWatchlistStatus.WATCHED,
        updatedAt: new Date(),
      };

      watchlistRepository.findOne.mockResolvedValue(mockWatchlist);
      watchlistRepository.save.mockResolvedValue(updatedWatchlist);

      const result = await service.update('watchlist-1', statusOnlyDto);

      expect(result).toEqual(updatedWatchlist);
      expect(watchlistRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          ...mockWatchlist,
          status: EWatchlistStatus.WATCHED,
        }),
      );
    });

    it('should update only notes field', async () => {
      const notesOnlyDto: UpdateWatchlistDto = {
        notes: 'Updated notes',
      };

      const updatedWatchlist = {
        ...mockWatchlist,
        notes: 'Updated notes',
        updatedAt: new Date(),
      };

      watchlistRepository.findOne.mockResolvedValue(mockWatchlist);
      watchlistRepository.save.mockResolvedValue(updatedWatchlist);

      const result = await service.update('watchlist-1', notesOnlyDto);

      expect(result).toEqual(updatedWatchlist);
      expect(watchlistRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          ...mockWatchlist,
          notes: 'Updated notes',
        }),
      );
    });

    it('should update only personalRating field', async () => {
      const ratingOnlyDto: UpdateWatchlistDto = {
        personalRating: 9,
      };

      const updatedWatchlist = {
        ...mockWatchlist,
        personalRating: 9,
        updatedAt: new Date(),
      };

      watchlistRepository.findOne.mockResolvedValue(mockWatchlist);
      watchlistRepository.save.mockResolvedValue(updatedWatchlist);

      const result = await service.update('watchlist-1', ratingOnlyDto);

      expect(result).toEqual(updatedWatchlist);
      expect(watchlistRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          ...mockWatchlist,
          personalRating: 9,
        }),
      );
    });

    it('should handle empty update DTO', async () => {
      const emptyDto: UpdateWatchlistDto = {};

      watchlistRepository.findOne.mockResolvedValue(mockWatchlist);
      watchlistRepository.save.mockResolvedValue(mockWatchlist);

      const result = await service.update('watchlist-1', emptyDto);

      expect(result).toEqual(mockWatchlist);
      expect(watchlistRepository.save).toHaveBeenCalledWith(mockWatchlist);
    });

    it('should preserve unchanged fields', async () => {
      watchlistRepository.findOne.mockResolvedValue(mockWatchlist);
      watchlistRepository.save.mockResolvedValue({
        ...mockWatchlist,
        ...updateDto,
        updatedAt: new Date(),
      });

      const result = await service.update('watchlist-1', updateDto);

      expect(result.userId).toBe('user-1');
      expect(result.movie).toEqual(mockMovie);
      expect(result.createdAt).toEqual(mockWatchlist.createdAt);
    });
  });
});
