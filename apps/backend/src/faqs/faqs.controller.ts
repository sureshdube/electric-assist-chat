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

  @Post('seed')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async seedFaqs(@Request() req) {
    // Manual seeding endpoint for testing
    const predefinedFAQs = [
      {
        question: "How do I charge my electric scooter?",
        answer: "To charge your electric scooter, follow these steps: 1) Ensure the scooter is turned off, 2) Connect the charger to the charging port (usually located under a rubber cover), 3) Plug the charger into a wall outlet, 4) The LED indicator will show red while charging and green when fully charged. A full charge typically takes 3-6 hours.",
        keywords: ["charge", "charging", "battery", "charger", "plug", "power"]
      },
      {
        question: "What is the maximum speed of the scooter?",
        answer: "Most electric scooters have a maximum speed between 15-25 mph (24-40 km/h), depending on the model. The speed can be affected by factors like rider weight, terrain, battery level, and weather conditions. Always check your local laws for speed limits on electric scooters.",
        keywords: ["speed", "maximum", "fast", "mph", "kmh", "velocity"]
      },
      {
        question: "How far can I travel on a single charge?",
        answer: "The range on a single charge varies by model but typically ranges from 15-40 miles (24-64 km). Factors affecting range include: rider weight, terrain (hills reduce range), riding style, weather conditions, and battery age. For best range, maintain steady speeds and keep tires properly inflated.",
        keywords: ["range", "distance", "miles", "kilometers", "travel", "battery life"]
      }
    ];

    const results = [];
    for (const faqData of predefinedFAQs) {
      try {
        const faq = await this.faqsService.create(faqData, req.user.id);
        results.push(faq);
      } catch (error) {
        console.log('FAQ already exists or error:', error.message);
      }
    }

    return { message: 'Seeding completed', created: results.length };
  }
}