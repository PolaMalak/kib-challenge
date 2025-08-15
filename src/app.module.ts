import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import configuration, {
  databaseConfig,
  tmdbConfig,
  authConfig,
} from './config/configuration';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { TmdbModule } from './tmdb/tmdb.module';
import { CacheModule } from './cache/cache.module';
import { MovieModule } from './movie/movie.module';
import { GenreModule } from './genre/genre.module';
import { RatingModule } from './rating/rating.module';
import { WatchlistModule } from './watchlist/watchlist.module';
import { AdminModule } from './admin/admin.module';

@Module({
  controllers: [AppController],
  providers: [AppService],
  imports: [
    ConfigModule.forRoot({
      load: [configuration, databaseConfig, tmdbConfig, authConfig],
      isGlobal: true,
    }),
    DatabaseModule,
    AuthModule,
    TmdbModule,
    CacheModule,
    MovieModule,
    GenreModule,
    RatingModule,
    WatchlistModule,
    AdminModule,
  ],
})
export class AppModule {}
