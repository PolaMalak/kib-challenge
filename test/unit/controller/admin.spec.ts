import { Test, TestingModule } from '@nestjs/testing';
import { AdminController } from '../../../src/admin/admin.controller';
import { AdminService } from '../../../src/admin/admin.service';
import { EMovieStatus } from '../../../src/types/enums/movie-status.enum';

describe('AdminController', () => {
  let controller: AdminController;
  let adminService: jest.Mocked<AdminService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminController],
      providers: [
        {
          provide: AdminService,
          useValue: {
            createMovie: jest.fn(),
            findAllMovies: jest.fn(),
            syncMovieFromTmdb: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AdminController>(AdminController);
    adminService = module.get(AdminService);
  });

  it('should call adminService.createMovie in createMovie', async () => {
    const dto = { title: 'Test Movie' } as any;
    const mockMovie = { id: '1', title: 'Test Movie' } as any;
    adminService.createMovie.mockResolvedValue(mockMovie);

    const result = await controller.createMovie(dto);

    expect(adminService.createMovie).toHaveBeenCalledWith(dto);
    expect(result).toEqual(mockMovie);
  });

  it('should call adminService.syncMovieFromTmdb in syncMovieFromTmdb', async () => {
    const mockMovie = { id: '1', title: 'TMDB Movie' } as any;
    adminService.syncMovieFromTmdb.mockResolvedValue(mockMovie);

    const result = await controller.syncMovieFromTmdb(
      123,
      EMovieStatus.POPULAR,
    );

    expect(adminService.syncMovieFromTmdb).toHaveBeenCalledWith(
      123,
      EMovieStatus.POPULAR,
    );
    expect(result).toEqual(mockMovie);
  });
});
