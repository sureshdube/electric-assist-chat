import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { FaqsService } from './faqs.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { CreateFaqDto, UpdateFaqDto, QueryFaqDto } from './dto';

@Controller('faqs')
export class FaqsController {
  constructor(private readonly faqsService: FaqsService) {}

  @Get('search')
  async searchFaqs(@Query('q') query: string) {
    return this.faqsService.searchFaqs(query);
  }

  @Get()
  async findAll(@Query() query: QueryFaqDto) {
    return this.faqsService.findAll(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.faqsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard)
  async create(@Body() createFaqDto: CreateFaqDto, @Request() req) {
    return this.faqsService.create(createFaqDto, req.user.id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async update(@Param('id') id: string, @Body() updateFaqDto: UpdateFaqDto) {
    return this.faqsService.update(id, updateFaqDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async remove(@Param('id') id: string) {
    return this.faqsService.remove(id);
  }
}