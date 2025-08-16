import { Test, TestingModule } from '@nestjs/testing';
import { AdminService } from '../../../src/admin/admin.service';
import { MovieService } from '../../../src/movie/movie.service';
import { TmdbService } from '../../../src/tmdb/tmdb.service';
import { CacheService } from '../../../src/cache/cache.service';
import { GenreService } from '../../../src/genre/genre.service';
import { EMovieStatus } from 'src/types/enums/movie-status.enum';

describe('AdminService', () => {
  let service: AdminService;
  let movieService: jest.Mocked<MovieService>;
  let tmdbService: jest.Mocked<TmdbService>;
  let genreService: jest.Mocked<GenreService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        {
          provide: MovieService,
          useValue: {
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
            create: jest.fn(),
            syncFromTmdb: jest.fn(),
            syncPopularMovies: jest.fn(),
            syncNowPlayingMovies: jest.fn(),
            syncTopRatedMovies: jest.fn(),
            syncUpcomingMovies: jest.fn(),
            searchMovies: jest.fn(),
            getGenres: jest.fn(),
            getMoviesByGenre: jest.fn(),
          },
        },
        { provide: TmdbService, useValue: { getMovieGenres: jest.fn() } },
        { provide: CacheService, useValue: {} },
        { provide: GenreService, useValue: { syncFromTmdb: jest.fn() } },
      ],
    }).compile();

    service = module.get<AdminService>(AdminService);
    movieService = module.get(MovieService);
    tmdbService = module.get(TmdbService);
    genreService = module.get(GenreService);
  });

  it('should call movieService.create in createMovie', async () => {
    const dto = { tmdbId: 1, title: 'Test Movie' };
    const mockMovie = {
      id: '1',
      tmdbId: 1,
      title: 'Test Movie',
      overview: 'Test overview',
      posterPath: '/test.jpg',
      backdropPath: '/backdrop.jpg',
      originalLanguage: 'en',
      adult: false,
      genreIds: [],
      status: 'POPULAR' as EMovieStatus,
      isSynced: false,
      rating: 0,
      voteCount: 0,
      releaseDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
      genres: [],
      ratings: [],
      watchlists: [],
    };
    movieService.create.mockResolvedValue(mockMovie);

    const result = await service.createMovie(dto);

    expect(movieService.create).toHaveBeenCalledWith(dto);
    expect(result).toEqual(mockMovie);
  });

  it('should sync genres from TMDB', async () => {
    const tmdbGenres = [{ id: 1, name: 'Action' }];
    const mockGenres = [
      {
        id: '1',
        tmdbId: 1,
        name: 'Action',
        description: 'Action movies',
        movieIds: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        movies: [],
      },
    ];

    tmdbService.getMovieGenres.mockResolvedValue(tmdbGenres);
    genreService.syncFromTmdb.mockResolvedValue(mockGenres);

    const result = await service.syncGenresFromTmdb();

    expect(tmdbService.getMovieGenres).toHaveBeenCalled();
    expect(genreService.syncFromTmdb).toHaveBeenCalledWith(tmdbGenres);
    expect(result).toEqual(mockGenres);
  });
});
