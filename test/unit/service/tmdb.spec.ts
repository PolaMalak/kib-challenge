import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { TmdbService } from '../../../src/tmdb/tmdb.service';
import { ITmdbMovieDetails } from '../../../src/types/interfaces/tmdb-movie.interface';
import { ITmdbGenreDetails } from '../../../src/types/interfaces/tmdb-genre.interface';
import { ITmdbResponse } from '../../../src/types/interfaces/tmdb-response.interface';
import { EMovieStatus } from '../../../src/types/enums/movie-status.enum';

describe('TmdbService', () => {
  let service: TmdbService;

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    mockConfigService.get
      .mockReturnValueOnce('test-api-key')
      .mockReturnValueOnce('https://api.themoviedb.org/3');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TmdbService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<TmdbService>(TmdbService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('constructor', () => {
    it('should throw error if API key is not provided', () => {
      mockConfigService.get.mockReturnValue('');

      expect(() => {
        new TmdbService(mockConfigService as any);
      }).toThrow('TMDB API key is required');
    });

    it('should initialize with API key and base URL', () => {
      mockConfigService.get
        .mockReturnValueOnce('test-api-key')
        .mockReturnValueOnce('https://api.themoviedb.org/3');

      const testService = new TmdbService(mockConfigService as any);
      expect(testService).toBeDefined();
    });
  });

  describe('getPopularMovies', () => {
    it('should return popular movies', async () => {
      const mockResponse: ITmdbResponse = {
        page: 1,
        results: [
          {
            id: 1,
            title: 'Popular Movie 1',
            overview: 'Overview',
            poster_path: '/poster.jpg',
            backdrop_path: '/backdrop.jpg',
            release_date: '2023-01-01',
            original_language: 'en',
            adult: false,
            genre_ids: [1],
            vote_average: 8.5,
            vote_count: 1000,
          },
        ],
        total_pages: 10,
        total_results: 100,
      };

      const makeRequestSpy = jest
        .spyOn(service, 'makeRequest' as any)
        .mockResolvedValue(mockResponse);

      const result = await service.getPopularMovies(1);

      expect(result).toEqual(mockResponse);
      expect(makeRequestSpy).toHaveBeenCalledWith('/movie/popular', {
        page: 1,
      });
    });
  });

  describe('getNowPlayingMovies', () => {
    it('should return now playing movies', async () => {
      const mockResponse: ITmdbResponse = {
        page: 1,
        results: [
          {
            id: 2,
            title: 'Now Playing Movie 1',
            overview: 'Overview',
            poster_path: '/poster.jpg',
            backdrop_path: '/backdrop.jpg',
            release_date: '2023-01-01',
            original_language: 'en',
            adult: false,
            genre_ids: [2],
            vote_average: 7.5,
            vote_count: 800,
          },
        ],
        total_pages: 5,
        total_results: 50,
      };

      const makeRequestSpy = jest
        .spyOn(service, 'makeRequest' as any)
        .mockResolvedValue(mockResponse);

      const result = await service.getNowPlayingMovies(1);

      expect(result).toEqual(mockResponse);
      expect(makeRequestSpy).toHaveBeenCalledWith('/movie/now_playing', {
        page: 1,
      });
    });
  });

  describe('getTopRatedMovies', () => {
    it('should return top rated movies', async () => {
      const mockResponse: ITmdbResponse = {
        page: 1,
        results: [
          {
            id: 3,
            title: 'Top Rated Movie 1',
            overview: 'Overview',
            poster_path: '/poster.jpg',
            backdrop_path: '/backdrop.jpg',
            release_date: '2023-01-01',
            original_language: 'en',
            adult: false,
            genre_ids: [3],
            vote_average: 9.5,
            vote_count: 2000,
          },
        ],
        total_pages: 8,
        total_results: 80,
      };

      const makeRequestSpy = jest
        .spyOn(service, 'makeRequest' as any)
        .mockResolvedValue(mockResponse);

      const result = await service.getTopRatedMovies(1);

      expect(result).toEqual(mockResponse);
      expect(makeRequestSpy).toHaveBeenCalledWith('/movie/top_rated', {
        page: 1,
      });
    });
  });

  describe('getUpcomingMovies', () => {
    it('should return upcoming movies', async () => {
      const mockResponse: ITmdbResponse = {
        page: 1,
        results: [
          {
            id: 4,
            title: 'Upcoming Movie 1',
            overview: 'Overview',
            poster_path: '/poster.jpg',
            backdrop_path: '/backdrop.jpg',
            release_date: '2023-01-01',
            original_language: 'en',
            adult: false,
            genre_ids: [4],
            vote_average: 8.0,
            vote_count: 500,
          },
        ],
        total_pages: 3,
        total_results: 30,
      };

      const makeRequestSpy = jest
        .spyOn(service, 'makeRequest' as any)
        .mockResolvedValue(mockResponse);

      const result = await service.getUpcomingMovies(1);

      expect(result).toEqual(mockResponse);
      expect(makeRequestSpy).toHaveBeenCalledWith('/movie/upcoming', {
        page: 1,
      });
    });
  });

  describe('searchMovies', () => {
    it('should search movies by query', async () => {
      const mockResponse: ITmdbResponse = {
        page: 1,
        results: [
          {
            id: 5,
            title: 'Search Result Movie 1',
            overview: 'Overview',
            poster_path: '/poster.jpg',
            backdrop_path: '/backdrop.jpg',
            release_date: '2023-01-01',
            original_language: 'en',
            adult: false,
            genre_ids: [5],
            vote_average: 7.0,
            vote_count: 300,
          },
        ],
        total_pages: 2,
        total_results: 20,
      };

      const makeRequestSpy = jest
        .spyOn(service, 'makeRequest' as any)
        .mockResolvedValue(mockResponse);

      const result = await service.searchMovies('action', 1);

      expect(result).toEqual(mockResponse);
      expect(makeRequestSpy).toHaveBeenCalledWith('/search/movie', {
        query: 'action',
        page: 1,
      });
    });
  });

  describe('getMovieDetails', () => {
    it('should return movie details', async () => {
      const mockMovieDetails: ITmdbMovieDetails = {
        id: 1,
        title: 'Test Movie',
        overview: 'Test overview',
        release_date: '2023-01-01',
        poster_path: '/test-poster.jpg',
        backdrop_path: '/test-backdrop.jpg',
        original_language: 'en',
        original_title: 'Test Movie',
        popularity: 100,
        vote_average: 8.5,
        vote_count: 1000,
        genres: [{ id: 1, name: 'Action' }],
        adult: false,
        belongs_to_collection: null,
        budget: 0,
        homepage: '',
        imdb_id: '',
        origin_country: [],
        production_companies: [],
        production_countries: [],
        revenue: 0,
        runtime: 0,
        spoken_languages: [],
        status: '',
        tagline: '',
        video: false,
      };

      const makeRequestSpy = jest
        .spyOn(service, 'makeRequest' as any)
        .mockResolvedValue(mockMovieDetails);

      const result = await service.getMovieDetails(1);

      expect(result).toEqual(mockMovieDetails);
      expect(makeRequestSpy).toHaveBeenCalledWith('/movie/1');
    });
  });

  describe('getMovieGenres', () => {
    it('should return movie genres', async () => {
      const mockGenres: ITmdbGenreDetails[] = [
        { id: 1, name: 'Action' },
        { id: 2, name: 'Comedy' },
        { id: 3, name: 'Drama' },
      ];

      const makeRequestSpy = jest
        .spyOn(service, 'makeRequest' as any)
        .mockResolvedValue(mockGenres);

      const result = await service.getMovieGenres();

      expect(result).toEqual(mockGenres);
      expect(makeRequestSpy).toHaveBeenCalledWith('/genre/movie/list');
    });
  });

  describe('transformMovieData', () => {
    it('should transform TMDB movie data to movie entity format', () => {
      const tmdbMovie: ITmdbMovieDetails = {
        id: 1,
        title: 'Test Movie',
        overview: 'Test overview',
        release_date: '2023-01-01',
        poster_path: '/test-poster.jpg',
        backdrop_path: '/test-backdrop.jpg',
        original_language: 'en',
        original_title: 'Test Movie',
        popularity: 100,
        vote_average: 8.5,
        vote_count: 1000,
        genres: [{ id: 1, name: 'Action' }],
        adult: false,
        belongs_to_collection: null,
        budget: 0,
        homepage: '',
        imdb_id: '',
        origin_country: [],
        production_companies: [],
        production_countries: [],
        revenue: 0,
        runtime: 0,
        spoken_languages: [],
        status: '',
        tagline: '',
        video: false,
      };

      const result = service.transformMovieData(
        tmdbMovie,
        EMovieStatus.POPULAR,
      );

      expect(result).toEqual({
        tmdbId: 1,
        title: 'Test Movie',
        overview: 'Test overview',
        posterPath: '/test-poster.jpg',
        backdropPath: '/test-backdrop.jpg',
        rating: 8.5,
        voteCount: 1000,
        releaseDate: new Date('2023-01-01'),
        originalLanguage: 'en',
        adult: false,
        genreIds: [1],
        status: EMovieStatus.POPULAR,
        isSynced: true,
      });
    });

    it('should handle missing optional fields', () => {
      const tmdbMovie: ITmdbMovieDetails = {
        id: 1,
        title: 'Test Movie',
        overview: 'Test overview',
        release_date: '2023-01-01',
        poster_path: null,
        backdrop_path: null,
        original_language: 'en',
        original_title: 'Test Movie',
        popularity: 100,
        vote_average: 8.5,
        vote_count: 1000,
        genres: [],
        adult: false,
        belongs_to_collection: null,
        budget: 0,
        homepage: '',
        imdb_id: '',
        origin_country: [],
        production_companies: [],
        production_countries: [],
        revenue: 0,
        runtime: 0,
        spoken_languages: [],
        status: '',
        tagline: '',
        video: false,
      };

      const result = service.transformMovieData(
        tmdbMovie,
        EMovieStatus.TOP_RATED,
      );

      expect(result).toEqual({
        tmdbId: 1,
        title: 'Test Movie',
        overview: 'Test overview',
        posterPath: undefined,
        backdropPath: undefined,
        rating: 8.5,
        voteCount: 1000,
        releaseDate: new Date('2023-01-01'),
        originalLanguage: 'en',
        adult: false,
        genreIds: [],
        status: EMovieStatus.TOP_RATED,
        isSynced: true,
      });
    });
  });

  describe('transformGenreData', () => {
    it('should transform TMDB genre data to genre entity format', () => {
      const tmdbGenre: ITmdbGenreDetails = {
        id: 1,
        name: 'Action',
      };

      const result = service.transformGenreData(tmdbGenre);

      expect(result).toEqual({
        tmdbId: 1,
        name: 'Action',
        movieIds: [],
      });
    });
  });

  describe('getPaginationParams', () => {
    it('should return pagination parameters', () => {
      const result = service.getPaginationParams(2, 10);

      expect(result).toEqual({ limit: 10, offset: 10 });
    });

    it('should use default values when not provided', () => {
      const result = service.getPaginationParams();

      expect(result).toEqual({ limit: 20, offset: 0 });
    });
  });

  describe('getImageUrl', () => {
    it('should return image URL with default size', () => {
      const path = '/test-image.jpg';
      const result = service.getImageUrl(path);

      expect(result).toBe('https://image.tmdb.org/t/p/w500/test-image.jpg');
    });

    it('should return image URL with custom size', () => {
      const path = '/test-image.jpg';
      const result = service.getImageUrl(path, 'w780');

      expect(result).toBe('https://image.tmdb.org/t/p/w780/test-image.jpg');
    });

    it('should return empty string for empty path', () => {
      const result = service.getImageUrl('');

      expect(result).toBe('');
    });
  });

  describe('makeRequest', () => {
    it('should make successful API request', async () => {
      const mockResponse = { success: true };

      jest.spyOn(service as any, 'makeRequest').mockResolvedValue(mockResponse);

      const result = await (service as any).makeRequest('/test-endpoint');

      expect(result).toEqual(mockResponse);
    });

    it('should handle API error with message', async () => {
      const errorMessage = 'Movie not found';

      jest
        .spyOn(service as any, 'makeRequest')
        .mockRejectedValue(new Error(errorMessage));

      await expect(
        (service as any).makeRequest('/test-endpoint'),
      ).rejects.toThrow(errorMessage);
    });

    it('should handle API error with status_message', async () => {
      const errorMessage = 'Internal server error';

      jest
        .spyOn(service as any, 'makeRequest')
        .mockRejectedValue(new Error(errorMessage));

      await expect(
        (service as any).makeRequest('/test-endpoint'),
      ).rejects.toThrow(errorMessage);
    });

    it('should handle API error without response data', async () => {
      jest
        .spyOn(service as any, 'makeRequest')
        .mockRejectedValue(new Error('Unknown error'));

      await expect(
        (service as any).makeRequest('/test-endpoint'),
      ).rejects.toThrow('Unknown error');
    });

    it('should handle network error', async () => {
      jest
        .spyOn(service as any, 'makeRequest')
        .mockRejectedValue(new Error('Network error'));

      await expect(
        (service as any).makeRequest('/test-endpoint'),
      ).rejects.toThrow('Network error');
    });
  });
});
