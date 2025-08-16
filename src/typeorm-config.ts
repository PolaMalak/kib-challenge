import { DataSource, DataSourceOptions } from 'typeorm';
import 'dotenv/config';
import { join } from 'path';

export const TypeormConfig = {
  type: 'sqlite',
  database: process.env.DATABASE_URL,
  entities: [join(__dirname, '**/*.entity.{ts,js}')],
  migrations: [join(__dirname, 'database/migrations/*.{ts,js}')],
  synchronize: false,
  logging: false,
};

export default new DataSource(TypeormConfig as DataSourceOptions);
