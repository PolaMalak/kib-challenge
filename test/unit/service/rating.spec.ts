import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RatingService } from '../../../src/rating/rating.service';
import { Rating } from '../../../src/entities/rating.entity';
import { Movie } from '../../../src/entities/movie.entity';
import { CreateRatingDto, UpdateRatingDto } from '../../../src/dto/rating.dto';
import { ERatingSource } from '../../../src/types/enums/rating-source.enum';

describe('RatingService', () => {
  let service: RatingService;

  const mockRatingRepository = {
    findAndCount: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    remove: jest.fn(),
    find: jest.fn(),
  };

  const mockMovieRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RatingService,
        {
          provide: getRepositoryToken(Rating),
          useValue: mockRatingRepository,
        },
        {
          provide: getRepositoryToken(Movie),
          useValue: mockMovieRepository,
        },
      ],
    }).compile();

    service = module.get<RatingService>(RatingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new rating', async () => {
      const createRatingDto: CreateRatingDto = {
        value: 8.5,
        source: ERatingSource.USER,
        comment: 'Great movie!',
      };

      const movie = {
        id: '1',
        title: 'Test Movie',
      };

      const rating = {
        id: '1',
        value: 8.5,
        comment: 'Great movie!',
        movie,
        userId: 'user1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockMovieRepository.findOne.mockResolvedValue(movie);
      mockRatingRepository.findOne.mockResolvedValue(null);
      mockRatingRepository.create.mockReturnValue(rating);
      mockRatingRepository.save.mockResolvedValue(rating);

      const result = await service.create(createRatingDto, '1', 'user1');

      expect(result).toEqual(rating);
      expect(mockMovieRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
      expect(mockRatingRepository.findOne).toHaveBeenCalledWith({
        where: {
          movie: { id: '1' },
          userId: 'user1',
        },
        relations: ['movie'],
      });
      expect(mockRatingRepository.create).toHaveBeenCalledWith({
        ...createRatingDto,
        movie,
        userId: 'user1',
      });
      expect(mockRatingRepository.save).toHaveBeenCalledWith(rating);
    });

    it('should throw error if movie not found', async () => {
      const createRatingDto: CreateRatingDto = {
        value: 8.5,
        source: ERatingSource.USER,
        comment: 'Great movie!',
      };

      mockMovieRepository.findOne.mockResolvedValue(null);

      await expect(
        service.create(createRatingDto, '1', 'user1'),
      ).rejects.toThrow('Movie with ID 1 not found');
    });

    it('should throw error if user already rated this movie', async () => {
      const createRatingDto: CreateRatingDto = {
        value: 8.5,
        source: ERatingSource.USER,
        comment: 'Great movie!',
      };

      const movie = {
        id: '1',
        title: 'Test Movie',
      };

      mockMovieRepository.findOne.mockResolvedValue(movie);
      mockRatingRepository.findOne.mockResolvedValue({ id: '1' });

      await expect(
        service.create(createRatingDto, '1', 'user1'),
      ).rejects.toThrow('User has already rated this movie');
    });
  });

  describe('findOne', () => {
    it('should return a rating by id', async () => {
      const rating = {
        id: '1',
        value: 8.5,
        comment: 'Great movie!',
        movie: { id: '1', title: 'Test Movie' },
        userId: 'user1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRatingRepository.findOne.mockResolvedValue(rating);

      const result = await service.findOne('1');

      expect(result).toEqual(rating);
      expect(mockRatingRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['movie'],
      });
    });

    it('should throw error if rating not found', async () => {
      mockRatingRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('1')).rejects.toThrow(
        'Rating with ID 1 not found',
      );
    });
  });

  describe('update', () => {
    it('should update a rating', async () => {
      const rating = {
        id: '1',
        value: 8.5,
        comment: 'Great movie!',
        movie: { id: '1', title: 'Test Movie' },
        userId: 'user1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updateRatingDto: UpdateRatingDto = {
        value: 9.0,
        comment: 'Excellent movie!',
      };

      const updatedRating = {
        ...rating,
        ...updateRatingDto,
      };

      mockRatingRepository.findOne.mockResolvedValue(rating);
      mockRatingRepository.save.mockResolvedValue(updatedRating);

      const result = await service.update('1', updateRatingDto);

      expect(result).toEqual(updatedRating);
      expect(mockRatingRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['movie'],
      });
      expect(mockRatingRepository.save).toHaveBeenCalledWith(updatedRating);
    });
  });

  describe('remove', () => {
    it('should remove a rating', async () => {
      const rating = {
        id: '1',
        value: 8.5,
        comment: 'Great movie!',
        movie: { id: '1', title: 'Test Movie' },
        userId: 'user1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRatingRepository.findOne.mockResolvedValue(rating);

      await service.remove('1');

      expect(mockRatingRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['movie'],
      });
      expect(mockRatingRepository.remove).toHaveBeenCalledWith(rating);
    });
  });

  describe('getUserRatings', () => {
    it('should return user ratings with pagination', async () => {
      const userId = 'user1';
      const page = 1;
      const limit = 20;

      const ratings = [
        {
          id: '1',
          value: 8.5,
          comment: 'Great movie!',
          movie: { id: '1', title: 'Test Movie 1' },
          userId,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          value: 7.0,
          comment: 'Good movie!',
          movie: { id: '2', title: 'Test Movie 2' },
          userId,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const total = 2;

      mockRatingRepository.findAndCount.mockResolvedValue([ratings, total]);

      const result = await service.getUserRatings(userId, page, limit);

      expect(result).toEqual({ ratings, total });
      expect(mockRatingRepository.findAndCount).toHaveBeenCalledWith({
        where: { userId },
        relations: ['movie'],
        order: { createdAt: 'DESC' },
        skip: 0,
        take: limit,
      });
    });
  });

  describe('getMovieRatings', () => {
    it('should return movie ratings with pagination and average rating', async () => {
      const movieId = '1';
      const page = 1;
      const limit = 20;

      const ratings = [
        {
          id: '1',
          value: 8.5,
          comment: 'Great movie!',
          movie: { id: movieId, title: 'Test Movie' },
          userId: 'user1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          value: 7.5,
          comment: 'Good movie!',
          movie: { id: movieId, title: 'Test Movie' },
          userId: 'user2',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const total = 2;
      const averageRating = 8.0;

      mockRatingRepository.findAndCount.mockResolvedValue([ratings, total]);

      const result = await service.getMovieRatings(movieId, page, limit);

      expect(result).toEqual({ ratings, total, averageRating });
      expect(mockRatingRepository.findAndCount).toHaveBeenCalledWith({
        where: { movie: { id: movieId } },
        relations: ['movie'],
        order: { createdAt: 'DESC' },
        skip: 0,
        take: limit,
      });
    });
  });

  describe('getAverageRating', () => {
    it('should return average rating for a movie', async () => {
      const movieId = '1';
      const ratings = [{ value: 8.5 }, { value: 7.5 }, { value: 9.0 }];

      mockRatingRepository.find.mockResolvedValue(ratings);

      const result = await service.getAverageRating(movieId);

      expect(result).toBe(8.3);
      expect(mockRatingRepository.find).toHaveBeenCalledWith({
        where: { movie: { id: movieId } },
      });
    });

    it('should return 0 if no ratings found', async () => {
      const movieId = '1';

      mockRatingRepository.find.mockResolvedValue([]);

      const result = await service.getAverageRating(movieId);

      expect(result).toBe(0);
    });
  });

  describe('getUserRatingForMovie', () => {
    it('should return user rating for a movie', async () => {
      const userId = 'user1';
      const movieId = '1';

      const rating = {
        id: '1',
        value: 8.5,
        comment: 'Great movie!',
        movie: { id: movieId, title: 'Test Movie' },
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRatingRepository.findOne.mockResolvedValue(rating);

      const result = await service.getUserRatingForMovie(userId, movieId);

      expect(result).toEqual(rating);
      expect(mockRatingRepository.findOne).toHaveBeenCalledWith({
        where: {
          userId,
          movie: { id: movieId },
        },
        relations: ['movie'],
      });
    });

    it('should return null if no rating found', async () => {
      const userId = 'user1';
      const movieId = '1';

      mockRatingRepository.findOne.mockResolvedValue(null);

      const result = await service.getUserRatingForMovie(userId, movieId);

      expect(result).toBeNull();
    });
  });

  describe('updateRatingForMovie', () => {
    it('should update user rating for a movie', async () => {
      const userId = 'user1';
      const movieId = '1';
      const updateRatingDto: UpdateRatingDto = {
        value: 9.0,
        comment: 'Excellent movie!',
      };

      const rating = {
        id: '1',
        value: 8.5,
        comment: 'Great movie!',
        movie: { id: movieId, title: 'Test Movie' },
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedRating = {
        ...rating,
        ...updateRatingDto,
      };

      mockRatingRepository.findOne.mockResolvedValue(rating);
      mockRatingRepository.save.mockResolvedValue(updatedRating);

      const result = await service.updateRatingForMovie(
        userId,
        movieId,
        updateRatingDto,
      );

      expect(result).toEqual(updatedRating);
      expect(mockRatingRepository.findOne).toHaveBeenCalledWith({
        where: {
          userId,
          movie: { id: movieId },
        },
        relations: ['movie'],
      });
      expect(mockRatingRepository.save).toHaveBeenCalledWith(updatedRating);
    });

    it('should throw error if rating not found', async () => {
      const userId = 'user1';
      const movieId = '1';
      const updateRatingDto: UpdateRatingDto = {
        value: 9.0,
        comment: 'Excellent movie!',
      };

      mockRatingRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateRatingForMovie(userId, movieId, updateRatingDto),
      ).rejects.toThrow('Rating not found for this user and movie');
    });
  });

  describe('deleteRatingForMovie', () => {
    it('should delete user rating for a movie', async () => {
      const userId = 'user1';
      const movieId = '1';

      const rating = {
        id: '1',
        value: 8.5,
        comment: 'Great movie!',
        movie: { id: movieId, title: 'Test Movie' },
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRatingRepository.findOne.mockResolvedValue(rating);

      await service.deleteRatingForMovie(userId, movieId);

      expect(mockRatingRepository.findOne).toHaveBeenCalledWith({
        where: {
          userId,
          movie: { id: movieId },
        },
        relations: ['movie'],
      });
      expect(mockRatingRepository.remove).toHaveBeenCalledWith(rating);
    });

    it('should throw error if rating not found', async () => {
      const userId = 'user1';
      const movieId = '1';

      mockRatingRepository.findOne.mockResolvedValue(null);

      await expect(
        service.deleteRatingForMovie(userId, movieId),
      ).rejects.toThrow('Rating not found for this user and movie');
    });
  });
});
