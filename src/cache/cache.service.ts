import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class CacheService {
  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: Cache) {}

  async get<T>(key: string): Promise<T | undefined> {
    return this.cacheManager.get<T>(key);
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    await this.cacheManager.set(key, value, ttl);
  }

  async del(key: string): Promise<void> {
    await this.cacheManager.del(key);
  }

  generateMovieKey(movieId: string): string {
    return `movie:${movieId}`;
  }

  generateMovieTmdbKey(tmdbId: number): string {
    return `movie:tmdb:${tmdbId}`;
  }

  generateMoviesListKey(options: Record<string, any>): string {
    const {
      search,
      genre,
      language,
      minRating,
      maxRating,
      year,
      status,
      page,
      limit,
    } = options;
    return `movies:all:${search}:${genre}:${language}:${minRating}:${maxRating}:${year}:${status}:${page}:${limit}`;
  }

  generateMoviesByGenreKey(
    genreName: string,
    page: number,
    limit: number,
  ): string {
    return `movies:genre:${genreName}:${page}:${limit}`;
  }

  generateGenresKey(): string {
    return 'genres:all';
  }
}
