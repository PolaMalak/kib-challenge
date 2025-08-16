import { Test, TestingModule } from '@nestjs/testing';
import { RatingController } from '../../../src/rating/rating.controller';
import { RatingService } from '../../../src/rating/rating.service';
import { CreateRatingDto, UpdateRatingDto } from '../../../src/dto/rating.dto';
import { Rating } from '../../../src/entities/rating.entity';
import { IRequestWithUser } from '../../../src/types/interfaces/request-user.interface';

describe('RatingController', () => {
  let controller: RatingController;
  let ratingService: jest.Mocked<RatingService>;

  const mockUser = { userId: 'user123' };
  const mockRequest = { user: mockUser } as IRequestWithUser;

  beforeEach(async () => {
    const mockService: Partial<jest.Mocked<RatingService>> = {
      create: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      getUserRatings: jest.fn(),
      getMovieRatings: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RatingController],
      providers: [
        {
          provide: RatingService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<RatingController>(RatingController);
    ratingService = module.get(RatingService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call ratingService.create with correct params', async () => {
      const dto: CreateRatingDto = { score: 5, comment: 'Awesome' };
      const movieId = 'movie1';
      const expected = { id: 'r1', ...dto } as Rating;

      ratingService.create.mockResolvedValue(expected);

      const result = await controller.create(mockRequest, dto, movieId);

      expect(ratingService.create).toHaveBeenCalledWith(
        dto,
        movieId,
        mockUser.userId,
      );
      expect(result).toEqual(expected);
    });
  });

  describe('findOne', () => {
    it('should call ratingService.findOne', async () => {
      const ratingId = 'r1';
      const expected = { id: ratingId, score: 4 } as Rating;

      ratingService.findOne.mockResolvedValue(expected);

      const result = await controller.findOne(ratingId);

      expect(ratingService.findOne).toHaveBeenCalledWith(ratingId);
      expect(result).toEqual(expected);
    });
  });

  describe('update', () => {
    it('should call ratingService.update', async () => {
      const ratingId = 'r1';
      const dto: UpdateRatingDto = { score: 3 };
      const expected = { id: ratingId, score: 3 } as Rating;

      ratingService.update.mockResolvedValue(expected);

      const result = await controller.update(ratingId, dto);

      expect(ratingService.update).toHaveBeenCalledWith(ratingId, dto);
      expect(result).toEqual(expected);
    });
  });

  describe('remove', () => {
    it('should call ratingService.remove', async () => {
      const ratingId = 'r1';

      ratingService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(ratingId);

      expect(ratingService.remove).toHaveBeenCalledWith(ratingId);
      expect(result).toBeUndefined();
    });
  });

  describe('getUserRatings', () => {
    it('should call ratingService.getUserRatings with provided page and limit', async () => {
      const expected = { ratings: [], total: 0 };
      const page = 2;
      const limit = 5;

      ratingService.getUserRatings.mockResolvedValue(expected);

      const result = await controller.getUserRatings(mockRequest, page, limit);

      expect(ratingService.getUserRatings).toHaveBeenCalledWith(
        mockUser.userId,
        page,
        limit,
      );
      expect(result).toEqual(expected);
    });

    it('should use default page and limit when not provided', async () => {
      const expected = { ratings: [], total: 0 };

      ratingService.getUserRatings.mockResolvedValue(expected);

      const result = await controller.getUserRatings(mockRequest);

      expect(ratingService.getUserRatings).toHaveBeenCalledWith(
        mockUser.userId,
        1,
        20,
      );
      expect(result).toEqual(expected);
    });
  });

  describe('getMovieRatings', () => {
    it('should call ratingService.getMovieRatings with provided page and limit', async () => {
      const movieId = 'movie1';
      const expected = { ratings: [], total: 0, averageRating: 0 };
      const page = 3;
      const limit = 15;

      ratingService.getMovieRatings.mockResolvedValue(expected);

      const result = await controller.getMovieRatings(movieId, page, limit);

      expect(ratingService.getMovieRatings).toHaveBeenCalledWith(
        movieId,
        page,
        limit,
      );
      expect(result).toEqual(expected);
    });

    it('should use default page and limit when not provided', async () => {
      const movieId = 'movie1';
      const expected = { ratings: [], total: 0, averageRating: 0 };

      ratingService.getMovieRatings.mockResolvedValue(expected);

      const result = await controller.getMovieRatings(movieId);

      expect(ratingService.getMovieRatings).toHaveBeenCalledWith(
        movieId,
        1,
        20,
      );
      expect(result).toEqual(expected);
    });
  });
});
