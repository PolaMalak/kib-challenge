import { Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Genre } from 'src/entities/genre.entity';
import { Movie } from 'src/entities/movie.entity';
import { Rating } from 'src/entities/rating.entity';
import { User } from 'src/entities/user.entity';
import { Watchlist } from 'src/entities/watchlist.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'sqlite',
        database: configService.get('database.database') || './data/movies2.db',
        entities: configService.get('database.entities'),
        migrations: configService.get('database.migrations'),
        logging: configService.get('app.nodeEnv') === 'development',
        migrationsRun: true,
        synchronize: false,
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([Movie, Genre, Rating, Watchlist, User]),
  ],
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}
