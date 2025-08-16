import { Test, TestingModule } from '@nestjs/testing';
import { RatingController } from '../../../src/rating/rating.controller';
import { RatingService } from '../../../src/rating/rating.service';
import { CreateRatingDto, UpdateRatingDto } from '../../../src/dto/rating.dto';

describe('RatingController', () => {
  let controller: RatingController;
  let ratingService: jest.Mocked<RatingService>;

  const mockUser = { userId: 'user123' };
  const mockRequest = { user: mockUser } as any;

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
    it('should call ratingService.create with correct parameters', async () => {
      const dto: CreateRatingDto = { score: 5, comment: 'Great movie' };
      const movieId = 'movie123';
      const expected = { id: 'rating1', ...dto } as Rating;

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
      const ratingId = 'rating123';
      const expected = { id: ratingId, score: 4 } as Rating;

      ratingService.findOne.mockResolvedValue(expected);

      const result = await controller.findOne(ratingId);

      expect(ratingService.findOne).toHaveBeenCalledWith(ratingId);
      expect(result).toEqual(expected);
    });
  });

  describe('update', () => {
    it('should call ratingService.update', async () => {
      const ratingId = 'rating123';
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
      const ratingId = 'rating123';

      ratingService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(ratingId);

      expect(ratingService.remove).toHaveBeenCalledWith(ratingId);
      expect(result).toBeUndefined();
    });
  });

  describe('getUserRatings', () => {
    it('should call ratingService.getUserRatings', async () => {
      const page = 2;
      const limit = 10;
      const expected = { ratings: [], total: 0 };

      ratingService.getUserRatings.mockResolvedValue(expected);

      const result = await controller.getUserRatings(mockRequest, page, limit);

      expect(ratingService.getUserRatings).toHaveBeenCalledWith(
        mockUser.userId,
        page,
        limit,
      );
      expect(result).toEqual(expected);
    });
  });

  describe('getMovieRatings', () => {
    it('should call ratingService.getMovieRatings', async () => {
      const movieId = 'movie123';
      const page = 1;
      const limit = 20;
      const expected = { ratings: [], total: 0, averageRating: 0 };

      ratingService.getMovieRatings.mockResolvedValue(expected);

      const result = await controller.getMovieRatings(movieId, page, limit);

      expect(ratingService.getMovieRatings).toHaveBeenCalledWith(
        movieId,
        page,
        limit,
      );
      expect(result).toEqual(expected);
    });
  });
});
