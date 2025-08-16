import { Test, TestingModule } from '@nestjs/testing';
import { JwtAuthGuard } from '../../../src/auth/jwt-auth.guard';
import { DatabaseService } from '../../../src/database/database.service';
import { MovieController } from '../../../src/movie/movie.controller';
import { MovieService } from '../../../src/movie/movie.service';
import { Movie } from '../../../src/entities/movie.entity';

describe('MovieController', () => {
  let controller: MovieController;
  let movieService: MovieService;

  const mockMovieService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    searchMovies: jest.fn(),
    getGenres: jest.fn(),
    getMoviesByGenre: jest.fn(),
  };

  const mockDatabaseService = {};

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MovieController],
      providers: [
        { provide: MovieService, useValue: mockMovieService },
        { provide: DatabaseService, useValue: mockDatabaseService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<MovieController>(MovieController);
    movieService = module.get<MovieService>(MovieService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated movies', async () => {
      const queryDto = { search: 'test', page: 1, limit: 10 } as any;
      const result = { movies: [], total: 0, page: 1, limit: 10 };
      mockMovieService.findAll.mockResolvedValue(result);

      expect(await controller.findAll(queryDto)).toEqual(result);
      expect(movieService.findAll).toHaveBeenCalledWith(queryDto);
    });
  });

  describe('findOne', () => {
    it('should return a single movie', async () => {
      const movie = { id: '1', title: 'Movie Title' } as Movie;
      mockMovieService.findOne.mockResolvedValue(movie);

      expect(await controller.findOne('1')).toEqual(movie);
      expect(movieService.findOne).toHaveBeenCalledWith('1');
    });
  });

  describe('searchMovies', () => {
    it('should return search results', async () => {
      const result = { movies: [], total: 0 };
      mockMovieService.searchMovies.mockResolvedValue(result);

      expect(await controller.searchMovies('batman', 2)).toEqual(result);
      expect(movieService.searchMovies).toHaveBeenCalledWith('batman', 2);
    });
  });

  describe('getGenres', () => {
    it('should return genres', async () => {
      const genres = [{ id: 1, name: 'Action' }];
      mockMovieService.getGenres.mockResolvedValue(genres);

      expect(await controller.getGenres()).toEqual(genres);
      expect(movieService.getGenres).toHaveBeenCalled();
    });
  });

  describe('getMoviesByGenre', () => {
    it('should return movies by genre', async () => {
      const result = { movies: [], total: 0 };
      mockMovieService.getMoviesByGenre.mockResolvedValue(result);

      expect(await controller.getMoviesByGenre('Action', 3, 15)).toEqual(
        result,
      );
      expect(movieService.getMoviesByGenre).toHaveBeenCalledWith(
        'Action',
        3,
        15,
      );
    });
  });
});
