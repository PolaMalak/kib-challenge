import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Genre } from '../entities/genre.entity';
import { GenreService } from './genre.service';
import { TmdbModule } from '../tmdb/tmdb.module';

@Module({
  imports: [TypeOrmModule.forFeature([Genre]), TmdbModule],
  providers: [GenreService],
  exports: [GenreService],
})
export class GenreModule {}
