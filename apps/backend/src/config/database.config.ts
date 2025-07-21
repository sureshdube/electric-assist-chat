import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { User, Chat, ChatMessage, FAQ, Order, Ticket } from '../database/entities';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'postgres',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'scooter_support',
  entities: [User, Chat, ChatMessage, FAQ, Order, Ticket],
  migrations: ['dist/database/migrations/*.js'],
  migrationsRun: true,
  synchronize: process.env.NODE_ENV !== 'production',
  logging: process.env.NODE_ENV === 'development',
};