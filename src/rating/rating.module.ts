import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RatingController } from './rating.controller';
import { RatingService } from './rating.service';
import { Rating } from '../entities/rating.entity';
import { Movie } from '../entities/movie.entity';
import { CacheService } from '../cache/cache.service';

@Module({
  imports: [TypeOrmModule.forFeature([Rating, Movie])],
  controllers: [RatingController],
  providers: [RatingService, CacheService],
  exports: [RatingService],
})
export class RatingModule {}
