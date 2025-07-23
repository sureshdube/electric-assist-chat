import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User, FAQ } from '../entities';
import { DataSeederService } from './data-seeder.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, FAQ])],
  providers: [DataSeederService],
  exports: [DataSeederService],
})
export class SeederModule {}