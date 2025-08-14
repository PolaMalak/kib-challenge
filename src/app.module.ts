import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Movie } from './entities/movie.entity';
import { Genre } from './entities/genre.entity';
import { Rating } from './entities/rating.entity';
import { Watchlist } from './entities/watchlist.entity';
import { User } from './entities/user.entity';
import configuration, {
  databaseConfig,
  tmdbConfig,
  authConfig,
} from './config/configuration';
import { DatabaseModule } from './database/database.module';

@Module({
  controllers: [AppController],
  providers: [AppService],
  imports: [
    ConfigModule.forRoot({
      load: [configuration, databaseConfig, tmdbConfig, authConfig],
      isGlobal: true,
    }),
    DatabaseModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'sqlite',
        database: configService.get('database.database'),
        entities: [__dirname + '/entities/*.entity{.ts,.js}'],
        synchronize: configService.get('app.nodeEnv') === 'development',
        logging: configService.get('app.nodeEnv') === 'development',
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([Movie, Genre, Rating, Watchlist, User]),
  ],
})
export class AppModule {}
