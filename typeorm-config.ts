import { DataSource } from 'typeorm';
import { DataSourceOptions } from 'typeorm/browser';
export const TypeormConfig = {
  type: 'sqlite',
  database: process.env.DATABASE_URL,
  entities: ['src/entities/*.entity{.js,.ts}'],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
  logging: false,
};

export default new DataSource(TypeormConfig as DataSourceOptions);
