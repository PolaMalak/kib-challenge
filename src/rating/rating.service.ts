import {
  Injectable,
  HttpException,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from '../entities/rating.entity';
import { Movie } from '../entities/movie.entity';
import { CreateRatingDto, UpdateRatingDto } from '../dto/rating.dto';

@Injectable()
export class RatingService {
  constructor(
    @InjectRepository(Rating)
    private readonly ratingRepository: Repository<Rating>,
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
  ) {}

  async create(
    createRatingDto: CreateRatingDto,
    movieId: string,
    userId: string,
  ): Promise<Rating> {
    const movie = await this.movieRepository.findOne({
      where: { id: movieId },
    });

    if (!movie) {
      throw new NotFoundException(`Movie with ID ${movieId} not found`);
    }

    const existingRating = await this.ratingRepository.findOne({
      where: {
        movie: { id: movieId },
        userId,
      },
      relations: ['movie'],
    });

    if (existingRating) {
      throw new HttpException(
        'User has already rated this movie',
        HttpStatus.CONFLICT,
      );
    }
    const rating = this.ratingRepository.create({
      ...createRatingDto,
      movie,
      userId,
    });
    return this.ratingRepository.save(rating);
  }

  async findOne(id: string): Promise<Rating> {
    const rating = await this.ratingRepository.findOne({
      where: { id },
      relations: ['movie'],
    });

    if (!rating) {
      throw new NotFoundException(`Rating with ID ${id} not found`);
    }

    return rating;
  }

  async update(id: string, updateRatingDto: UpdateRatingDto): Promise<Rating> {
    const rating = await this.findOne(id);

    Object.assign(rating, updateRatingDto);

    return this.ratingRepository.save(rating);
  }

  async remove(id: string): Promise<void> {
    const rating = await this.findOne(id);
    await this.ratingRepository.remove(rating);
  }

  async getUserRatings(
    userId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{ ratings: Rating[]; total: number }> {
    const [ratings, total] = await this.ratingRepository.findAndCount({
      where: { userId },
      relations: ['movie'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { ratings, total };
  }

  async getMovieRatings(
    movieId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{ ratings: Rating[]; total: number; averageRating: number }> {
    const [ratings, total] = await this.ratingRepository.findAndCount({
      where: { movie: { id: movieId } },
      relations: ['movie'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    const averageRating = this.calculateAverageRating(ratings);

    return { ratings, total, averageRating };
  }

  async getAverageRating(movieId: string): Promise<number> {
    const ratings = await this.ratingRepository.find({
      where: { movie: { id: movieId } },
    });

    return this.calculateAverageRating(ratings);
  }

  async getUserRatingForMovie(
    userId: string,
    movieId: string,
  ): Promise<Rating | null> {
    return this.ratingRepository.findOne({
      where: {
        userId,
        movie: { id: movieId },
      },
      relations: ['movie'],
    });
  }

  async updateRatingForMovie(
    userId: string,
    movieId: string,
    updateRatingDto: UpdateRatingDto,
  ): Promise<Rating> {
    const rating = await this.getUserRatingForMovie(userId, movieId);

    if (!rating) {
      throw new NotFoundException('Rating not found for this user and movie');
    }

    Object.assign(rating, updateRatingDto);

    return this.ratingRepository.save(rating);
  }

  async deleteRatingForMovie(userId: string, movieId: string): Promise<void> {
    const rating = await this.getUserRatingForMovie(userId, movieId);

    if (!rating) {
      throw new NotFoundException('Rating not found for this user and movie');
    }

    await this.ratingRepository.remove(rating);
  }

  private calculateAverageRating(ratings: Rating[]): number {
    if (!ratings || ratings.length === 0) return 0;

    const total = ratings.reduce((sum, rating) => sum + rating.value, 0);
    return Number((total / ratings.length).toFixed(1));
  }
}
