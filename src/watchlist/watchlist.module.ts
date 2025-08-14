import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WatchlistController } from './watchlist.controller';
import { WatchlistService } from './watchlist.service';
import { Watchlist } from '../entities/watchlist.entity';
import { Movie } from '../entities/movie.entity';
import { CacheService } from '../cache/cache.service';

@Module({
  imports: [TypeOrmModule.forFeature([Watchlist, Movie])],
  controllers: [WatchlistController],
  providers: [WatchlistService, CacheService],
  exports: [WatchlistService],
})
export class WatchlistModule {}
