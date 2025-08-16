import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { Movie } from '../entities/movie.entity';
import { Genre } from '../entities/genre.entity';
import { Rating } from '../entities/rating.entity';
import { Watchlist } from '../entities/watchlist.entity';
import { DatabaseModule } from '../database/database.module';
import { TmdbModule } from 'src/tmdb/tmdb.module';
import { MovieModule } from '../movie/movie.module';
import { GenreModule } from '../genre/genre.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Movie, Genre, Rating, Watchlist]),
    DatabaseModule,
    TmdbModule,
    MovieModule,
    GenreModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
