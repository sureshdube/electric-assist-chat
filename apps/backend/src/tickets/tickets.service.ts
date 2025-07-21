import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket, TicketStatus } from '../database/entities';
import { CreateTicketDto, UpdateTicketDto, QueryTicketsDto } from './dto';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private ticketRepository: Repository<Ticket>,
  ) {}

  async create(createTicketDto: CreateTicketDto, userId: string) {
    const ticketNumber = this.generateTicketNumber();
    
    const ticket = this.ticketRepository.create({
      ...createTicketDto,
      ticketNumber,
      userId,
    });

    return this.ticketRepository.save(ticket);
  }

  async findAll(query: QueryTicketsDto, userId?: string) {
    const { page = 1, limit = 10, status, priority, search } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.ticketRepository.createQueryBuilder('ticket')
      .leftJoinAndSelect('ticket.user', 'user')
      .leftJoinAndSelect('ticket.order', 'order')
      .select([
        'ticket.id',
        'ticket.ticketNumber',
        'ticket.subject',
        'ticket.description',
        'ticket.status',
        'ticket.priority',
        'ticket.createdAt',
        'ticket.updatedAt',
        'user.id',
        'user.name',
        'user.phone',
        'order.id',
        'order.orderNumber',
        'order.scooterModel',
      ]);

    if (userId) {
      queryBuilder.where('ticket.userId = :userId', { userId });
    }

    if (status) {
      queryBuilder.andWhere('ticket.status = :status', { status });
    }

    if (priority) {
      queryBuilder.andWhere('ticket.priority = :priority', { priority });
    }

    if (search) {
      queryBuilder.andWhere(
        'ticket.ticketNumber ILIKE :search OR ticket.subject ILIKE :search OR ticket.description ILIKE :search',
        { search: `%${search}%` }
      );
    }

    const [tickets, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .orderBy('ticket.createdAt', 'DESC')
      .getManyAndCount();

    return {
      tickets,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, userId?: string) {
    const queryBuilder = this.ticketRepository.createQueryBuilder('ticket')
      .leftJoinAndSelect('ticket.user', 'user')
      .leftJoinAndSelect('ticket.order', 'order')
      .where('ticket.id = :id', { id });

    if (userId) {
      queryBuilder.andWhere('ticket.userId = :userId', { userId });
    }

    const ticket = await queryBuilder.getOne();

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    return ticket;
  }

  async findByTicketNumber(ticketNumber: string, userId?: string) {
    const queryBuilder = this.ticketRepository.createQueryBuilder('ticket')
      .leftJoinAndSelect('ticket.user', 'user')
      .leftJoinAndSelect('ticket.order', 'order')
      .where('ticket.ticketNumber = :ticketNumber', { ticketNumber });

    if (userId) {
      queryBuilder.andWhere('ticket.userId = :userId', { userId });
    }

    const ticket = await queryBuilder.getOne();

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    return ticket;
  }

  async update(id: string, updateTicketDto: UpdateTicketDto) {
    const ticket = await this.findOne(id);
    
    Object.assign(ticket, updateTicketDto);
    
    return this.ticketRepository.save(ticket);
  }

  async remove(id: string) {
    const ticket = await this.findOne(id);
    await this.ticketRepository.remove(ticket);
    return { message: 'Ticket deleted successfully' };
  }

  private generateTicketNumber(): string {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `TKT-${timestamp.slice(-6)}${random}`;
  }
}