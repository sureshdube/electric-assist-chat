import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request, Put } from '@nestjs/common';
import { ChatsService } from './chats.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { CreateChatDto, SendMessageDto, QueryChatsDto, EscalateChatDto } from './dto';
import { UserRole } from '../database/entities';

@Controller('chats')
@UseGuards(JwtAuthGuard)
export class ChatsController {
  constructor(private readonly chatsService: ChatsService) {}

  @Get()
  async findAll(@Query() query: QueryChatsDto, @Request() req) {
    const userId = req.user.role === UserRole.ADMIN ? undefined : req.user.id;
    return this.chatsService.findAll(query, userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req) {
    const userId = req.user.role === UserRole.ADMIN ? undefined : req.user.id;
    return this.chatsService.findOne(id, userId);
  }

  @Post()
  async create(@Body() createChatDto: CreateChatDto, @Request() req) {
    return this.chatsService.create(createChatDto, req.user.id);
  }

  @Post(':id/messages')
  async sendMessage(
    @Param('id') chatId: string,
    @Body() sendMessageDto: SendMessageDto,
    @Request() req,
  ) {
    return this.chatsService.sendMessage(chatId, sendMessageDto, req.user.id);
  }

  @Put('messages/:messageId/unsatisfactory')
  async markMessageUnsatisfactory(@Param('messageId') messageId: string, @Request() req) {
    return this.chatsService.markMessageUnsatisfactory(messageId, req.user.id);
  }

  @Put(':id/escalate')
  async escalateChat(
    @Param('id') chatId: string,
    @Body() escalateChatDto: EscalateChatDto,
    @Request() req,
  ) {
    return this.chatsService.escalateChat(chatId, escalateChatDto.reason, req.user.id);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  async remove(@Param('id') id: string) {
    return this.chatsService.remove(id);
  }
}