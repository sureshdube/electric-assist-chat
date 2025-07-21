import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { FAQ } from '../database/entities';
import { CreateFaqDto, UpdateFaqDto, QueryFaqDto } from './dto';

@Injectable()
export class FaqsService {
  constructor(
    @InjectRepository(FAQ)
    private faqRepository: Repository<FAQ>,
  ) {}

  async create(createFaqDto: CreateFaqDto, createdById: string) {
    const faq = this.faqRepository.create({
      ...createFaqDto,
      createdById,
    });

    return this.faqRepository.save(faq);
  }

  async findAll(query: QueryFaqDto) {
    const { page = 1, limit = 10, search, isActive } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.faqRepository.createQueryBuilder('faq')
      .leftJoinAndSelect('faq.createdBy', 'user')
      .select([
        'faq.id',
        'faq.question',
        'faq.answer',
        'faq.keywords',
        'faq.isActive',
        'faq.createdAt',
        'faq.updatedAt',
        'user.id',
        'user.name',
      ]);

    if (search) {
      queryBuilder.where(
        'faq.question ILIKE :search OR faq.answer ILIKE :search OR :search = ANY(faq.keywords)',
        { search: `%${search}%` }
      );
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('faq.isActive = :isActive', { isActive });
    }

    const [faqs, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .orderBy('faq.updatedAt', 'DESC')
      .getManyAndCount();

    return {
      faqs,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const faq = await this.faqRepository.findOne({
      where: { id },
      relations: ['createdBy'],
    });

    if (!faq) {
      throw new NotFoundException('FAQ not found');
    }

    return faq;
  }

  async searchFaqs(query: string) {
    const keywords = query.toLowerCase().split(' ');
    
    const faqs = await this.faqRepository.createQueryBuilder('faq')
      .where('faq.isActive = true')
      .andWhere(
        keywords.map((_, index) => 
          `(faq.question ILIKE :keyword${index} OR faq.answer ILIKE :keyword${index} OR :keyword${index} = ANY(faq.keywords))`
        ).join(' OR '),
        keywords.reduce((params, keyword, index) => {
          params[`keyword${index}`] = `%${keyword}%`;
          return params;
        }, {})
      )
      .orderBy('faq.updatedAt', 'DESC')
      .limit(5)
      .getMany();

    return faqs;
  }

  async update(id: string, updateFaqDto: UpdateFaqDto) {
    const faq = await this.findOne(id);
    
    Object.assign(faq, updateFaqDto);
    
    return this.faqRepository.save(faq);
  }

  async remove(id: string) {
    const faq = await this.findOne(id);
    await this.faqRepository.remove(faq);
    return { message: 'FAQ deleted successfully' };
  }
}