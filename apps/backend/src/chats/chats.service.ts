import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Chat, ChatMessage, MessageSender } from '../database/entities';
import { FaqsService } from '../faqs/faqs.service';
import { CreateChatDto, SendMessageDto, QueryChatsDto } from './dto';

@Injectable()
export class ChatsService {
  constructor(
    @InjectRepository(Chat)
    private chatRepository: Repository<Chat>,
    @InjectRepository(ChatMessage)
    private chatMessageRepository: Repository<ChatMessage>,
    private faqsService: FaqsService,
  ) {}

  async create(createChatDto: CreateChatDto, userId: string) {
    const chat = this.chatRepository.create({
      ...createChatDto,
      userId,
    });

    return this.chatRepository.save(chat);
  }

  async findAll(query: QueryChatsDto, userId?: string) {
    const { page = 1, limit = 10, search } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.chatRepository.createQueryBuilder('chat')
      .leftJoinAndSelect('chat.user', 'user')
      .leftJoinAndSelect('chat.messages', 'messages')
      .select([
        'chat.id',
        'chat.title',
        'chat.isEscalated',
        'chat.escalationReason',
        'chat.createdAt',
        'user.id',
        'user.name',
        'user.phone',
        'messages.id',
        'messages.content',
        'messages.sender',
        'messages.createdAt',
      ]);

    if (userId) {
      queryBuilder.where('chat.userId = :userId', { userId });
    }

    if (search) {
      queryBuilder.andWhere('chat.title ILIKE :search', { search: `%${search}%` });
    }

    const [chats, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .orderBy('chat.createdAt', 'DESC')
      .getManyAndCount();

    return {
      chats,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, userId?: string) {
    const queryBuilder = this.chatRepository.createQueryBuilder('chat')
      .leftJoinAndSelect('chat.messages', 'messages')
      .leftJoinAndSelect('chat.user', 'user')
      .where('chat.id = :id', { id });

    if (userId) {
      queryBuilder.andWhere('chat.userId = :userId', { userId });
    }

    const chat = await queryBuilder
      .orderBy('messages.createdAt', 'ASC')
      .getOne();

    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    return chat;
  }

  async sendMessage(chatId: string, sendMessageDto: SendMessageDto, userId: string) {
    const chat = await this.findOne(chatId, userId);

    // Create user message
    const userMessage = this.chatMessageRepository.create({
      chatId,
      content: sendMessageDto.content,
      sender: MessageSender.USER,
      attachmentPath: sendMessageDto.attachmentPath,
      attachmentName: sendMessageDto.attachmentName,
    });

    await this.chatMessageRepository.save(userMessage);

    // Generate system response based on FAQs
    const faqs = await this.faqsService.searchFaqs(sendMessageDto.content);
    let systemResponse = 'I apologize, but I could not find a relevant answer to your question. Please contact our support team for further assistance.';

    if (faqs.length > 0) {
      systemResponse = faqs[0].answer;
    }

    const systemMessage = this.chatMessageRepository.create({
      chatId,
      content: systemResponse,
      sender: MessageSender.SYSTEM,
    });

    await this.chatMessageRepository.save(systemMessage);

    return this.findOne(chatId, userId);
  }

  async markMessageUnsatisfactory(messageId: string, userId: string) {
    const message = await this.chatMessageRepository.findOne({
      where: { id: messageId },
      relations: ['chat'],
    });

    if (!message || message.chat.userId !== userId) {
      throw new NotFoundException('Message not found');
    }

    message.isUnsatisfactory = true;
    await this.chatMessageRepository.save(message);

    return { message: 'Feedback recorded successfully' };
  }

  async escalateChat(chatId: string, reason: string, userId: string) {
    const chat = await this.findOne(chatId, userId);

    chat.isEscalated = true;
    chat.escalationReason = reason;

    await this.chatRepository.save(chat);

    return { message: 'Chat escalated successfully' };
  }

  async remove(id: string) {
    const chat = await this.findOne(id);
    await this.chatRepository.remove(chat);
    return { message: 'Chat deleted successfully' };
  }
}