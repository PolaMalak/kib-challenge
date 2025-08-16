import {
  IsNumber,
  IsString,
  IsOptional,
  IsEnum,
  IsUUID,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ERatingSource } from '../types/enums/rating-source.enum';

export class CreateRatingDto {
  @ApiProperty({ description: 'Rating value (0-10)' })
  @IsNumber()
  @Min(0)
  @Max(10)
  value: number;

  @ApiProperty({ description: 'Rating source', enum: ERatingSource })
  @IsEnum(ERatingSource)
  source: ERatingSource;

  @ApiProperty({ description: 'Rating comment', required: false })
  @IsOptional()
  @IsString()
  comment?: string;
}

export class UpdateRatingDto {
  @ApiProperty({ description: 'Rating value (0-10)', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  value?: number;

  @ApiProperty({
    description: 'Rating source',
    enum: ERatingSource,
    required: false,
  })
  @IsOptional()
  @IsEnum(ERatingSource)
  source?: ERatingSource;

  @ApiProperty({ description: 'Rating comment', required: false })
  @IsOptional()
  @IsString()
  comment?: string;
}
