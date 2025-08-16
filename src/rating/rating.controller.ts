import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { RatingService } from './rating.service';
import { CreateRatingDto, UpdateRatingDto } from '../dto/rating.dto';
import { Rating } from '../entities/rating.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import * as requestUserInterface from '../types/interfaces/request-user.interface';

@ApiTags('ratings')
@Controller('ratings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RatingController {
  constructor(private readonly ratingService: RatingService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new rating' })
  @ApiResponse({
    status: 201,
    description: 'Rating successfully created',
    type: Rating,
  })
  async create(
    @Request() req: requestUserInterface.IRequestWithUser,
    @Body() createRatingDto: CreateRatingDto,
    @Query('movieId') movieId: string,
  ): Promise<Rating> {
    return this.ratingService.create(createRatingDto, movieId, req.user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all ratings for the current user' })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Items per page',
    example: 20,
  })
  @ApiResponse({ status: 200, description: 'User ratings' })
  async getUserRatings(
    @Request() req: requestUserInterface.IRequestWithUser,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ): Promise<{ ratings: Rating[]; total: number }> {
    return this.ratingService.getUserRatings(req.user.userId, page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a rating by ID' })
  @ApiParam({ name: 'id', description: 'Rating ID' })
  @ApiResponse({ status: 200, description: 'Rating found', type: Rating })
  @ApiResponse({ status: 404, description: 'Rating not found' })
  async findOne(@Param('id') id: string): Promise<Rating> {
    return this.ratingService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a rating' })
  @ApiParam({ name: 'id', description: 'Rating ID' })
  @ApiResponse({
    status: 200,
    description: 'Rating successfully updated',
    type: Rating,
  })
  @ApiResponse({ status: 404, description: 'Rating not found' })
  async update(
    @Param('id') id: string,
    @Body() updateRatingDto: UpdateRatingDto,
  ): Promise<Rating> {
    return this.ratingService.update(id, updateRatingDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a rating' })
  @ApiParam({ name: 'id', description: 'Rating ID' })
  @ApiResponse({ status: 200, description: 'Rating successfully deleted' })
  @ApiResponse({ status: 404, description: 'Rating not found' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    return this.ratingService.remove(id);
  }

  @Get('movie/:movieId')
  @ApiOperation({ summary: 'Get all ratings for a movie' })
  @ApiParam({ name: 'movieId', description: 'Movie ID' })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Items per page',
    example: 20,
  })
  @ApiResponse({ status: 200, description: 'Movie ratings' })
  async getMovieRatings(
    @Param('movieId') movieId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ): Promise<{ ratings: Rating[]; total: number; averageRating: number }> {
    return this.ratingService.getMovieRatings(movieId, page, limit);
  }
}
