import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { JwtAuthGuard } from '../../../src/auth/jwt-auth.guard';
import { TmdbController } from '../../../src/tmdb/tmdb.controller';
import { TmdbService } from '../../../src/tmdb/tmdb.service';

describe('TmdbController', () => {
  let controller: TmdbController;
  let service: TmdbService;

  const mockTmdbService = {
    getPopularMovies: jest.fn(),
    getNowPlayingMovies: jest.fn(),
    getTopRatedMovies: jest.fn(),
    getUpcomingMovies: jest.fn(),
    searchMovies: jest.fn(),
    getMovieDetails: jest.fn(),
    getMovieGenres: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TmdbController],
      providers: [
        {
          provide: TmdbService,
          useValue: mockTmdbService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<TmdbController>(TmdbController);
    service = module.get<TmdbService>(TmdbService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getPopularMovies', () => {
    it('should return popular movies', async () => {
      const result = { results: [] };
      mockTmdbService.getPopularMovies.mockResolvedValue(result);

      expect(await controller.getPopularMovies(1)).toEqual(result);
      expect(service.getPopularMovies).toHaveBeenCalledWith(1);
    });
  });

  describe('getNowPlayingMovies', () => {
    it('should return now playing movies', async () => {
      const result = { results: [] };
      mockTmdbService.getNowPlayingMovies.mockResolvedValue(result);

      expect(await controller.getNowPlayingMovies(2)).toEqual(result);
      expect(service.getNowPlayingMovies).toHaveBeenCalledWith(2);
    });
  });

  describe('getTopRatedMovies', () => {
    it('should return top rated movies', async () => {
      const result = { results: [] };
      mockTmdbService.getTopRatedMovies.mockResolvedValue(result);

      expect(await controller.getTopRatedMovies(3)).toEqual(result);
      expect(service.getTopRatedMovies).toHaveBeenCalledWith(3);
    });
  });

  describe('getUpcomingMovies', () => {
    it('should return upcoming movies', async () => {
      const result = { results: [] };
      mockTmdbService.getUpcomingMovies.mockResolvedValue(result);

      expect(await controller.getUpcomingMovies(4)).toEqual(result);
      expect(service.getUpcomingMovies).toHaveBeenCalledWith(4);
    });
  });

  describe('searchMovies', () => {
    it('should throw if query param is missing', async () => {
      await expect(controller.searchMovies('', 1)).rejects.toThrow(
        new HttpException(
          'Query parameter is required',
          HttpStatus.BAD_REQUEST,
        ),
      );
      expect(service.searchMovies).not.toHaveBeenCalled();
    });

    it('should return search results', async () => {
      const result = { results: [] };
      mockTmdbService.searchMovies.mockResolvedValue(result);

      expect(await controller.searchMovies('batman', 1)).toEqual(result);
      expect(service.searchMovies).toHaveBeenCalledWith('batman', 1);
    });
  });

  describe('getMovieDetails', () => {
    it('should throw if movie ID is invalid', async () => {
      await expect(controller.getMovieDetails('abc')).rejects.toThrow(
        new HttpException('Invalid movie ID', HttpStatus.BAD_REQUEST),
      );
      expect(service.getMovieDetails).not.toHaveBeenCalled();
    });

    it('should return movie details', async () => {
      const result = { id: 123, title: 'Test Movie' };
      mockTmdbService.getMovieDetails.mockResolvedValue(result);

      expect(await controller.getMovieDetails('123')).toEqual(result);
      expect(service.getMovieDetails).toHaveBeenCalledWith(123);
    });
  });

  describe('getMovieGenres', () => {
    it('should return genres', async () => {
      const result = { genres: [] };
      mockTmdbService.getMovieGenres.mockResolvedValue(result);

      expect(await controller.getMovieGenres()).toEqual(result);
      expect(service.getMovieGenres).toHaveBeenCalled();
    });
  });
});
