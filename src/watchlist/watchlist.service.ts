import {
  Injectable,
  HttpException,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Watchlist } from '../entities/watchlist.entity';
import { Movie } from '../entities/movie.entity';
import { CreateWatchlistDto, UpdateWatchlistDto } from '../dto/watchlist.dto';
import { EWatchlistStatus } from '../types/enums/watchlist-status.enum';

@Injectable()
export class WatchlistService {
  constructor(
    @InjectRepository(Watchlist)
    private readonly watchlistRepository: Repository<Watchlist>,
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
  ) {}

  async create(
    createWatchlistDto: CreateWatchlistDto,
    userId: string,
  ): Promise<Watchlist> {
    const movie = await this.movieRepository.findOne({
      where: { id: createWatchlistDto.movieId },
    });

    if (!movie) {
      throw new NotFoundException(
        `Movie with ID ${createWatchlistDto.movieId} not found`,
      );
    }

    const existingWatchlist = await this.watchlistRepository.findOne({
      where: {
        movie: { id: createWatchlistDto.movieId },
        userId,
      },
      relations: ['movie'],
    });

    if (existingWatchlist) {
      throw new HttpException(
        "Movie is already in user's watchlist",
        HttpStatus.CONFLICT,
      );
    }

    const watchlist = this.watchlistRepository.create({
      ...createWatchlistDto,
      userId,
      movie,
    });
    return this.watchlistRepository.save(watchlist);
  }

  async findOne(id: string): Promise<Watchlist> {
    const watchlist = await this.watchlistRepository.findOne({
      where: { id },
      relations: ['movie'],
    });

    if (!watchlist) {
      throw new NotFoundException(`Watchlist item with ID ${id} not found`);
    }

    return watchlist;
  }

  async update(
    id: string,
    updateWatchlistDto: UpdateWatchlistDto,
  ): Promise<Watchlist> {
    const watchlist = await this.findOne(id);

    Object.assign(watchlist, updateWatchlistDto);

    return this.watchlistRepository.save(watchlist);
  }

  async remove(id: string): Promise<void> {
    const watchlist = await this.findOne(id);
    await this.watchlistRepository.remove(watchlist);
  }

  async getUserWatchlist(
    userId: string,
    page: number = 1,
    limit: number = 20,
    status?: EWatchlistStatus,
  ): Promise<{ watchlist: Watchlist[]; total: number }> {
    const whereCondition: { userId: string; status?: EWatchlistStatus } = {
      userId,
    };

    if (status) {
      whereCondition.status = status;
    }

    const [watchlist, total] = await this.watchlistRepository.findAndCount({
      where: whereCondition,
      relations: ['movie'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { watchlist, total };
  }

  async getUserWatchlistForMovie(
    userId: string,
    movieId: string,
  ): Promise<Watchlist | null> {
    return this.watchlistRepository.findOne({
      where: {
        userId,
        movie: { id: movieId },
      },
      relations: ['movie'],
    });
  }

  async removeFromWatchlist(userId: string, movieId: string): Promise<void> {
    const watchlist = await this.getUserWatchlistForMovie(userId, movieId);

    if (!watchlist) {
      throw new NotFoundException("Movie not found in user's watchlist");
    }

    await this.watchlistRepository.remove(watchlist);
  }
}
