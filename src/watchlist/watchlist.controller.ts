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
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { WatchlistService } from './watchlist.service';
import { CreateWatchlistDto, UpdateWatchlistDto } from '../dto/watchlist.dto';
import { Watchlist } from '../entities/watchlist.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { EWatchlistStatus } from '../types/enums/watchlist-status.enum';
import * as requestUserInterface from 'src/types/interfaces/request-user.interface';

@ApiTags('watchlists')
@Controller('watchlists')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WatchlistController {
  constructor(private readonly watchlistService: WatchlistService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new watchlist item' })
  @ApiResponse({
    status: 201,
    description: 'Watchlist item successfully created',
    type: Watchlist,
  })
  async create(
    @Body() createWatchlistDto: CreateWatchlistDto,
    @Request() req: requestUserInterface.IRequestWithUser,
  ): Promise<Watchlist> {
    return this.watchlistService.create(createWatchlistDto, req.user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all watchlist items for the current user' })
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
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filter by watchlist status',
    enum: EWatchlistStatus,
  })
  @ApiResponse({ status: 200, description: 'User watchlist' })
  async getUserWatchlist(
    @Request() req: requestUserInterface.IRequestWithUser,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('status') status?: EWatchlistStatus,
  ): Promise<{ watchlist: Watchlist[]; total: number }> {
    const statusEnum = status ? status : undefined;
    return this.watchlistService.getUserWatchlist(
      req.user.userId,
      page,
      limit,
      statusEnum,
    );
  }

  @Get('movie/:movieId')
  @ApiOperation({ summary: 'Get user watchlist item for a specific movie' })
  @ApiParam({ name: 'movieId', description: 'Movie ID' })
  @ApiResponse({ status: 200, description: 'User watchlist item for movie' })
  @ApiResponse({ status: 404, description: 'Watchlist item not found' })
  async getUserWatchlistForMovie(
    @Request() req: requestUserInterface.IRequestWithUser,
    @Param('movieId') movieId: string,
  ): Promise<Watchlist | null> {
    return this.watchlistService.getUserWatchlistForMovie(
      req.user.userId,
      movieId,
    );
  }

  @Put('movie/:movieId')
  @ApiOperation({ summary: 'Update user watchlist item for a specific movie' })
  @ApiParam({ name: 'movieId', description: 'Movie ID' })
  @ApiResponse({
    status: 200,
    description: 'Watchlist item successfully updated',
  })
  @ApiResponse({ status: 404, description: 'Watchlist item not found' })
  async updateWatchlist(
    @Request() req: requestUserInterface.IRequestWithUser,
    @Param('movieId') movieId: string,
    @Body() updateWatchlistDto: UpdateWatchlistDto,
  ): Promise<Watchlist> {
    const watchlist = await this.watchlistService.getUserWatchlistForMovie(
      req.user.userId,
      movieId,
    );

    if (!watchlist) {
      throw new NotFoundException("Movie not found in user's watchlist");
    }

    return this.watchlistService.update(watchlist.id, updateWatchlistDto);
  }

  @Delete('movie/:movieId')
  @ApiOperation({ summary: 'Remove movie from user watchlist' })
  @ApiParam({ name: 'movieId', description: 'Movie ID' })
  @ApiResponse({ status: 200, description: 'Movie removed from watchlist' })
  @ApiResponse({ status: 404, description: 'Movie not found in watchlist' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeFromWatchlist(
    @Request() req: requestUserInterface.IRequestWithUser,
    @Param('movieId') movieId: string,
  ): Promise<void> {
    return this.watchlistService.removeFromWatchlist(req.user.userId, movieId);
  }
}
