import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MovieController } from './movie.controller';
import { MovieService } from './movie.service';
import { Movie } from '../entities/movie.entity';
import { Rating } from '../entities/rating.entity';
import { Watchlist } from '../entities/watchlist.entity';
import { DatabaseService } from '../database/database.service';
import { TmdbService } from '../tmdb/tmdb.service';
import { CacheService } from '../cache/cache.service';
import { CacheModule } from '../cache/cache.module';
import { GenreModule } from '../genre/genre.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Movie, Rating, Watchlist]),
    CacheModule,
    GenreModule,
  ],
  controllers: [MovieController],
  providers: [MovieService, DatabaseService, TmdbService, CacheService],
  exports: [MovieService],
})
export class MovieModule {}
