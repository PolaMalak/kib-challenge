import {
  IsString,
  IsEnum,
  IsOptional,
  IsUUID,
  IsNumber,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { EWatchlistStatus } from 'src/types/enums/watchlist-status.enum';

export class CreateWatchlistDto {
  @ApiProperty({ description: 'Movie ID' })
  @IsUUID()
  movieId: string;

  @ApiProperty({
    description: 'Watchlist status',
    enum: EWatchlistStatus,
    default: EWatchlistStatus.WANT_TO_WATCH,
  })
  @IsOptional()
  @IsEnum(EWatchlistStatus)
  status?: EWatchlistStatus = EWatchlistStatus.WANT_TO_WATCH;

  @ApiProperty({ description: 'Personal notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ description: 'Personal rating (0-10)', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  personalRating?: number = 0;
}

export class UpdateWatchlistDto {
  @ApiProperty({
    description: 'Watchlist status',
    enum: EWatchlistStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(EWatchlistStatus)
  status?: EWatchlistStatus;

  @ApiProperty({ description: 'Personal notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ description: 'Personal rating (0-10)', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  personalRating?: number;
}

export class WatchlistQueryDto {
  @ApiProperty({ description: 'User ID' })
  @IsString()
  userId: string;

  @ApiProperty({
    description: 'Status filter',
    enum: EWatchlistStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(EWatchlistStatus)
  status?: EWatchlistStatus;

  @ApiProperty({ description: 'Include rated movies only', required: false })
  @IsOptional()
  @IsBoolean()
  onlyRated?: boolean;

  @ApiProperty({ description: 'Minimum personal rating', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  minPersonalRating?: number;

  @ApiProperty({ description: 'Maximum personal rating', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  maxPersonalRating?: number;

  @ApiProperty({ description: 'Page number', default: 1 })
  @IsOptional()
  @IsNumber()
  page?: number = 1;

  @ApiProperty({ description: 'Items per page', default: 20, maximum: 100 })
  @IsOptional()
  @IsNumber()
  limit?: number = 20;
}
