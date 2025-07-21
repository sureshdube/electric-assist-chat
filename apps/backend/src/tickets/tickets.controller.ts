import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { CreateTicketDto, UpdateTicketDto, QueryTicketsDto } from './dto';
import { UserRole } from '../database/entities';

@Controller('tickets')
@UseGuards(JwtAuthGuard)
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get()
  async findAll(@Query() query: QueryTicketsDto, @Request() req) {
    const userId = req.user.role === UserRole.ADMIN ? undefined : req.user.id;
    return this.ticketsService.findAll(query, userId);
  }

  @Get('number/:ticketNumber')
  async findByTicketNumber(@Param('ticketNumber') ticketNumber: string, @Request() req) {
    const userId = req.user.role === UserRole.ADMIN ? undefined : req.user.id;
    return this.ticketsService.findByTicketNumber(ticketNumber, userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req) {
    const userId = req.user.role === UserRole.ADMIN ? undefined : req.user.id;
    return this.ticketsService.findOne(id, userId);
  }

  @Post()
  async create(@Body() createTicketDto: CreateTicketDto, @Request() req) {
    return this.ticketsService.create(createTicketDto, req.user.id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateTicketDto: UpdateTicketDto, @Request() req) {
    // Customers can only update their own tickets, admins can update any
    if (req.user.role !== UserRole.ADMIN) {
      await this.ticketsService.findOne(id, req.user.id); // This will throw if not found or not owned
    }
    return this.ticketsService.update(id, updateTicketDto);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  async remove(@Param('id') id: string) {
    return this.ticketsService.remove(id);
  }
}