import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  port: parseInt(process.env.PORT || '8080', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
}));

export const databaseConfig = registerAs('database', () => ({
  type: process.env.DATABASE_TYPE || 'sqlite',
  database: process.env.DATABASE_URL || './data/movies.db',
  entities: [__dirname + '/entities/*.entity{.ts,.js}'],
  migrations: [__dirname + '/database/migrations/*.ts'],
  synchronize: false,
  logging: false,
}));

export const tmdbConfig = registerAs('tmdb', () => ({
  apiKey: process.env.TMDB_API_KEY,
  baseUrl: process.env.TMDB_BASE_URL,
}));

export const cacheConfig = registerAs('cache', () => ({
  ttl: parseInt(process.env.CACHE_TTL || '300', 10),
  maxSize: parseInt(process.env.CACHE_MAX_SIZE || '1000', 10),
}));

export const authConfig = registerAs('auth', () => ({
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
}));
