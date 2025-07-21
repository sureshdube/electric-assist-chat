import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatsService } from './chats.service';
import { ChatsController } from './chats.controller';
import { Chat, ChatMessage } from '../database/entities';
import { FaqsModule } from '../faqs/faqs.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Chat, ChatMessage]),
    FaqsModule,
  ],
  controllers: [ChatsController],
  providers: [ChatsService],
  exports: [ChatsService],
})
export class ChatsModule {}