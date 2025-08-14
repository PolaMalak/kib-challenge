import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Genre } from '../entities/genre.entity';
import { CacheService } from '../cache/cache.service';
import { ITmdbGenreDetails } from 'src/types/interfaces/tmdb-genre.interface';

@Injectable()
export class GenreService {
  constructor(
    @InjectRepository(Genre)
    private readonly genreRepository: Repository<Genre>,
    private readonly cacheService: CacheService,
  ) {}

  async findAll(): Promise<Genre[]> {
    const cacheKey = this.cacheService.generateGenresKey();
    const cachedGenres = await this.cacheService.get<Genre[]>(cacheKey);

    if (cachedGenres) {
      return cachedGenres;
    }

    const genres = await this.genreRepository.find({ order: { name: 'ASC' } });

    await this.cacheService.set(cacheKey, genres, 3600);

    return genres;
  }

  async findById(id: string): Promise<Genre | null> {
    return this.genreRepository.findOne({
      where: { id },
      relations: ['movies'],
    });
  }

  async findByTmdbId(tmdbId: number): Promise<Genre | null> {
    return this.genreRepository.findOne({ where: { tmdbId } });
  }

  async create(genreData: Partial<Genre>): Promise<Genre> {
    const genre = this.genreRepository.create(genreData);
    return this.genreRepository.save(genre);
  }

  async update(id: string, genreData: Partial<Genre>): Promise<Genre | null> {
    await this.genreRepository.update(id, genreData);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.genreRepository.delete(id);
  }

  async syncFromTmdb(tmdbGenres: ITmdbGenreDetails[]): Promise<Genre[]> {
    const genres: Genre[] = [];

    for (const tmdbGenre of tmdbGenres) {
      let genre = await this.findByTmdbId(tmdbGenre.id);

      if (!genre) {
        genre = await this.create({
          tmdbId: tmdbGenre.id,
          name: tmdbGenre.name,
          movieIds: [],
        });
      } else {
        genre = await this.genreRepository.save({
          ...genre,
          name: tmdbGenre.name,
        });
      }

      genres.push(genre);
    }

    return genres;
  }

  async getMoviesByGenre(
    genreName: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{ movies: any[]; total: number }> {
    const cacheKey = this.cacheService.generateMoviesByGenreKey(
      genreName,
      page,
      limit,
    );
    const cachedResult = await this.cacheService.get<{
      movies: any[];
      total: number;
    }>(cacheKey);

    if (cachedResult) {
      return cachedResult;
    }

    const genre = await this.genreRepository.findOne({
      where: { name: Like(`%${genreName}%`) },
      relations: ['movies'],
    });

    if (!genre) {
      throw new Error(`Genre ${genreName} not found`);
    }

    const [movies, total] = await this.genreRepository.manager
      .createQueryBuilder()
      .select('movie')
      .from('movie', 'movie')
      .leftJoin('movie.genres', 'genre')
      .where('genre.id = :genreId', { genreId: genre.id })
      .orderBy('movie.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const result = {
      movies,
      total,
    };

    await this.cacheService.set(cacheKey, result, 1800);

    return result;
  }
}
