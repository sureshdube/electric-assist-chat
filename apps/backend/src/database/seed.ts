import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSeederService } from './seeders/data-seeder.service';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '/app/.env' });

async function seed() {
  console.log('Starting database seeding...');
  
  const app = await NestFactory.createApplicationContext(AppModule);
  const seederService = app.get(DataSeederService);

  try {
    await seederService.seedAll();
    console.log('✅ Database seeding completed successfully');
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

seed();