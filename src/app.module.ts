import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import configuration, {
  databaseConfig,
  tmdbConfig,
  authConfig,
} from './config/configuration';

@Module({
  controllers: [AppController],
  providers: [AppService],
  imports: [
    ConfigModule.forRoot({
      load: [configuration, databaseConfig, tmdbConfig, authConfig],
      isGlobal: true,
    }),
  ],
})
export class AppModule {}
