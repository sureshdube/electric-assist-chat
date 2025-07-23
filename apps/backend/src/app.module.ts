import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';

// Import database configuration
import { databaseConfig } from './config/database.config';

// Import all entities
import * as entities from './database/entities';

// Import feature modules
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ChatsModule } from './chats/chats.module';
import { OrdersModule } from './orders/orders.module';
import { TicketsModule } from './tickets/tickets.module';
import { FaqsModule } from './faqs/faqs.module';
import { UploadModule } from './upload/upload.module';
import { SeederModule } from './database/seeders/seeder.module';
import { DataSeederService } from './database/seeders/data-seeder.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      ...databaseConfig,
      entities: Object.values(entities),
      synchronize: true, // Only for development
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'your-secret-key',
      signOptions: { expiresIn: '24h' },
    }),
    AuthModule,
    UsersModule,
    ChatsModule,
    OrdersModule,
    TicketsModule,
    FaqsModule,
    UploadModule,
    SeederModule,
  ],
})
export class AppModule implements OnApplicationBootstrap {
  constructor(private readonly seederService: DataSeederService) {}

  async onApplicationBootstrap() {
    // Run seeding when the application starts
    try {
      console.log('Running database seeding on application startup...');
      await this.seederService.seedAll();
    } catch (error) {
      console.warn('Database seeding failed during startup:', error.message);
    }
  }
}