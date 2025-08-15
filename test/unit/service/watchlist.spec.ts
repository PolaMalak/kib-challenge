import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WatchlistService } from '../../../src/watchlist/watchlist.service';
import { Watchlist } from '../../../src/entities/watchlist.entity';
import { Movie } from '../../../src/entities/movie.entity';
import {
  CreateWatchlistDto,
  UpdateWatchlistDto,
} from '../../../src/dto/watchlist.dto';
import { EWatchlistStatus } from '../../../src/types/enums/watchlist-status.enum';

describe('WatchlistService', () => {
  let service: WatchlistService;

  const mockWatchlistRepository = {
    findAndCount: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    remove: jest.fn(),
  };

  const mockMovieRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WatchlistService,
        {
          provide: getRepositoryToken(Watchlist),
          useValue: mockWatchlistRepository,
        },
        {
          provide: getRepositoryToken(Movie),
          useValue: mockMovieRepository,
        },
      ],
    }).compile();

    service = module.get<WatchlistService>(WatchlistService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new watchlist item', async () => {
      const createWatchlistDto: CreateWatchlistDto = {
        movieId: '1',
        status: EWatchlistStatus.WATCHED,
      };

      const movie = {
        id: '1',
        title: 'Test Movie',
      };

      const watchlist = {
        id: '1',
        movieId: '1',
        status: EWatchlistStatus.WATCHED,
        userId: 'user1',
        movie,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockMovieRepository.findOne.mockResolvedValue(movie);
      mockWatchlistRepository.findOne.mockResolvedValue(null);
      mockWatchlistRepository.create.mockReturnValue(watchlist);
      mockWatchlistRepository.save.mockResolvedValue(watchlist);

      const result = await service.create(createWatchlistDto, 'user1');

      expect(result).toEqual(watchlist);
      expect(mockMovieRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
      expect(mockWatchlistRepository.findOne).toHaveBeenCalledWith({
        where: {
          movie: { id: '1' },
          userId: 'user1',
        },
        relations: ['movie'],
      });
      expect(mockWatchlistRepository.create).toHaveBeenCalledWith({
        ...createWatchlistDto,
        userId: 'user1',
        movie,
      });
      expect(mockWatchlistRepository.save).toHaveBeenCalledWith(watchlist);
    });

    it('should throw error if movie not found', async () => {
      const createWatchlistDto: CreateWatchlistDto = {
        movieId: '1',
        status: EWatchlistStatus.WATCHED,
      };

      mockMovieRepository.findOne.mockResolvedValue(null);

      await expect(service.create(createWatchlistDto, 'user1')).rejects.toThrow(
        'Movie with ID 1 not found',
      );
    });

    it('should throw error if movie already in watchlist', async () => {
      const createWatchlistDto: CreateWatchlistDto = {
        movieId: '1',
        status: EWatchlistStatus.WATCHED,
      };

      const movie = {
        id: '1',
        title: 'Test Movie',
      };

      mockMovieRepository.findOne.mockResolvedValue(movie);
      mockWatchlistRepository.findOne.mockResolvedValue({ id: '1' });

      await expect(service.create(createWatchlistDto, 'user1')).rejects.toThrow(
        "Movie is already in user's watchlist",
      );
    });
  });

  describe('findOne', () => {
    it('should return a watchlist item by id', async () => {
      const watchlist = {
        id: '1',
        movieId: '1',
        status: EWatchlistStatus.WATCHED,
        userId: 'user1',
        movie: { id: '1', title: 'Test Movie' },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockWatchlistRepository.findOne.mockResolvedValue(watchlist);

      const result = await service.findOne('1');

      expect(result).toEqual(watchlist);
      expect(mockWatchlistRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['movie'],
      });
    });

    it('should throw error if watchlist item not found', async () => {
      mockWatchlistRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('1')).rejects.toThrow(
        'Watchlist item with ID 1 not found',
      );
    });
  });

  describe('update', () => {
    it('should update a watchlist item', async () => {
      const watchlist = {
        id: '1',
        movieId: '1',
        status: EWatchlistStatus.WATCHED,
        userId: 'user1',
        movie: { id: '1', title: 'Test Movie' },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updateWatchlistDto: UpdateWatchlistDto = {
        status: EWatchlistStatus.WANT_TO_WATCH,
      };

      const updatedWatchlist = {
        ...watchlist,
        ...updateWatchlistDto,
      };

      mockWatchlistRepository.findOne.mockResolvedValue(watchlist);
      mockWatchlistRepository.save.mockResolvedValue(updatedWatchlist);

      const result = await service.update('1', updateWatchlistDto);

      expect(result).toEqual(updatedWatchlist);
      expect(mockWatchlistRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['movie'],
      });
      expect(mockWatchlistRepository.save).toHaveBeenCalledWith(
        updatedWatchlist,
      );
    });
  });

  describe('remove', () => {
    it('should remove a watchlist item', async () => {
      const watchlist = {
        id: '1',
        movieId: '1',
        status: EWatchlistStatus.WATCHED,
        userId: 'user1',
        movie: { id: '1', title: 'Test Movie' },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockWatchlistRepository.findOne.mockResolvedValue(watchlist);

      await service.remove('1');

      expect(mockWatchlistRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['movie'],
      });
      expect(mockWatchlistRepository.remove).toHaveBeenCalledWith(watchlist);
    });
  });

  describe('getUserWatchlist', () => {
    it('should return user watchlist with pagination', async () => {
      const userId = 'user1';
      const page = 1;
      const limit = 20;

      const watchlist = [
        {
          id: '1',
          movieId: '1',
          status: EWatchlistStatus.WATCHED,
          userId,
          movie: { id: '1', title: 'Test Movie 1' },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          movieId: '2',
          status: EWatchlistStatus.WANT_TO_WATCH,
          userId,
          movie: { id: '2', title: 'Test Movie 2' },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const total = 2;

      mockWatchlistRepository.findAndCount.mockResolvedValue([
        watchlist,
        total,
      ]);

      const result = await service.getUserWatchlist(userId, page, limit);

      expect(result).toEqual({ watchlist, total });
      expect(mockWatchlistRepository.findAndCount).toHaveBeenCalledWith({
        where: { userId },
        relations: ['movie'],
        order: { createdAt: 'DESC' },
        skip: 0,
        take: limit,
      });
    });
  });

  describe('getUserWatchlistForMovie', () => {
    it('should return user watchlist item for a movie', async () => {
      const userId = 'user1';
      const movieId = '1';

      const watchlist = {
        id: '1',
        movieId,
        status: EWatchlistStatus.WATCHED,
        userId,
        movie: { id: movieId, title: 'Test Movie' },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockWatchlistRepository.findOne.mockResolvedValue(watchlist);

      const result = await service.getUserWatchlistForMovie(userId, movieId);

      expect(result).toEqual(watchlist);
      expect(mockWatchlistRepository.findOne).toHaveBeenCalledWith({
        where: {
          userId,
          movie: { id: movieId },
        },
        relations: ['movie'],
      });
    });

    it('should return null if no watchlist item found', async () => {
      const userId = 'user1';
      const movieId = '1';

      mockWatchlistRepository.findOne.mockResolvedValue(null);

      const result = await service.getUserWatchlistForMovie(userId, movieId);

      expect(result).toBeNull();
    });
  });

  describe('removeFromWatchlist', () => {
    it('should remove movie from user watchlist', async () => {
      const userId = 'user1';
      const movieId = '1';

      const watchlist = {
        id: '1',
        movieId,
        status: EWatchlistStatus.WATCHED,
        userId,
        movie: { id: movieId, title: 'Test Movie' },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockWatchlistRepository.findOne.mockResolvedValue(watchlist);

      await service.removeFromWatchlist(userId, movieId);

      expect(mockWatchlistRepository.findOne).toHaveBeenCalledWith({
        where: {
          userId,
          movie: { id: movieId },
        },
        relations: ['movie'],
      });
      expect(mockWatchlistRepository.remove).toHaveBeenCalledWith(watchlist);
    });

    it('should throw error if movie not found in watchlist', async () => {
      const userId = 'user1';
      const movieId = '1';

      mockWatchlistRepository.findOne.mockResolvedValue(null);

      await expect(
        service.removeFromWatchlist(userId, movieId),
      ).rejects.toThrow("Movie not found in user's watchlist");
    });
  });
});
