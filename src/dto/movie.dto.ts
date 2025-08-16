import {
  IsString,
  IsNumber,
  IsOptional,
  IsArray,
  IsEnum,
  IsDate,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { EMovieStatus } from '../types/enums/movie-status.enum';
import { Transform } from 'class-transformer';

export class CreateMovieDto {
  @ApiProperty({ description: 'TMDB movie ID' })
  @IsNumber()
  tmdbId: number;

  @ApiProperty({ description: 'Movie title' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Movie overview', required: false })
  @IsOptional()
  @IsString()
  overview?: string;

  @ApiProperty({ description: 'Poster path', required: false })
  @IsOptional()
  @IsString()
  posterPath?: string;

  @ApiProperty({ description: 'Backdrop path', required: false })
  @IsOptional()
  @IsString()
  backdropPath?: string;

  @ApiProperty({ description: 'Movie rating', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  rating?: number;

  @ApiProperty({ description: 'Vote count', required: false })
  @IsOptional()
  @IsNumber()
  voteCount?: number;

  @ApiProperty({ description: 'Release date', required: false })
  @IsOptional()
  @IsDate()
  releaseDate?: Date;

  @ApiProperty({ description: 'Original language', required: false })
  @IsOptional()
  @IsString()
  originalLanguage?: string;

  @ApiProperty({ description: 'Is adult content', required: false })
  @IsOptional()
  @IsBoolean()
  adult?: boolean;

  @ApiProperty({ description: 'Genre IDs', required: false })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  genreIds?: number[];

  @ApiProperty({
    description: 'Movie status',
    enum: EMovieStatus,
    default: EMovieStatus.POPULAR,
  })
  @IsOptional()
  @IsEnum(EMovieStatus)
  status?: EMovieStatus;

  @ApiProperty({ description: 'Is synced from TMDB', required: false })
  @IsOptional()
  @IsBoolean()
  isSynced?: boolean;
}

export class UpdateMovieDto {
  @ApiProperty({ description: 'Movie title', required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ description: 'Movie overview', required: false })
  @IsOptional()
  @IsString()
  overview?: string;

  @ApiProperty({ description: 'Poster path', required: false })
  @IsOptional()
  @IsString()
  posterPath?: string;

  @ApiProperty({ description: 'Backdrop path', required: false })
  @IsOptional()
  @IsString()
  backdropPath?: string;

  @ApiProperty({ description: 'Movie rating', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  rating?: number;

  @ApiProperty({ description: 'Vote count', required: false })
  @IsOptional()
  @IsNumber()
  voteCount?: number;

  @ApiProperty({ description: 'Release date', required: false })
  @IsOptional()
  @IsDate()
  releaseDate?: Date;

  @ApiProperty({ description: 'Original language', required: false })
  @IsOptional()
  @IsString()
  originalLanguage?: string;

  @ApiProperty({ description: 'Is adult content', required: false })
  @IsOptional()
  @IsBoolean()
  adult?: boolean;

  @ApiProperty({ description: 'Genre IDs', required: false })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  genreIds?: number[];

  @ApiProperty({
    description: 'Movie status',
    enum: EMovieStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(EMovieStatus)
  status?: EMovieStatus;

  @ApiProperty({ description: 'Is synced from TMDB', required: false })
  @IsOptional()
  @IsBoolean()
  isSynced?: boolean;
}

export class MovieQueryDto {
  @ApiProperty({ description: 'Search query', required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ description: 'Genre filter', required: false })
  @IsOptional()
  @IsString()
  genre?: string;

  @ApiProperty({ description: 'Language filter', required: false })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiProperty({ description: 'Minimum rating', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  @Transform(({ value }) => +value)
  minRating?: number;

  @ApiProperty({ description: 'Maximum rating', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  @Transform(({ value }) => +value)
  maxRating?: number;

  @ApiProperty({ description: 'Release year', required: false })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => +value)
  year?: number;

  @ApiProperty({
    description: 'Status filter',
    enum: EMovieStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(EMovieStatus)
  status?: EMovieStatus;

  @ApiProperty({ description: 'Page number', default: 1 })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => +value)
  page?: number = 1;

  @ApiProperty({ description: 'Items per page', default: 20, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => +value)
  limit?: number = 20;
}
