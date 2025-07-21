import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from '../database/entities';
import { CreateOrderDto, UpdateOrderDto, QueryOrdersDto } from './dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  async create(createOrderDto: CreateOrderDto, userId: string) {
    const orderNumber = this.generateOrderNumber();
    
    const order = this.orderRepository.create({
      ...createOrderDto,
      orderNumber,
      userId,
    });

    return this.orderRepository.save(order);
  }

  async findAll(query: QueryOrdersDto, userId?: string) {
    const { page = 1, limit = 10, status, search } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.orderRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user')
      .select([
        'order.id',
        'order.orderNumber',
        'order.scooterModel',
        'order.scooterColor',
        'order.amount',
        'order.status',
        'order.expectedDeliveryDate',
        'order.trackingNumber',
        'order.createdAt',
        'user.id',
        'user.name',
        'user.phone',
      ]);

    if (userId) {
      queryBuilder.where('order.userId = :userId', { userId });
    }

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere(
        'order.orderNumber ILIKE :search OR order.scooterModel ILIKE :search OR order.trackingNumber ILIKE :search',
        { search: `%${search}%` }
      );
    }

    const [orders, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .orderBy('order.createdAt', 'DESC')
      .getManyAndCount();

    return {
      orders,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, userId?: string) {
    const queryBuilder = this.orderRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.tickets', 'tickets')
      .where('order.id = :id', { id });

    if (userId) {
      queryBuilder.andWhere('order.userId = :userId', { userId });
    }

    const order = await queryBuilder.getOne();

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async findByOrderNumber(orderNumber: string, userId?: string) {
    const queryBuilder = this.orderRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.tickets', 'tickets')
      .where('order.orderNumber = :orderNumber', { orderNumber });

    if (userId) {
      queryBuilder.andWhere('order.userId = :userId', { userId });
    }

    const order = await queryBuilder.getOne();

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    const order = await this.findOne(id);
    
    Object.assign(order, updateOrderDto);
    
    return this.orderRepository.save(order);
  }

  async remove(id: string) {
    const order = await this.findOne(id);
    await this.orderRepository.remove(order);
    return { message: 'Order deleted successfully' };
  }

  private generateOrderNumber(): string {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `ORD-${timestamp.slice(-6)}${random}`;
  }

  // Mock data seeding for development
  async seedMockData() {
    const mockOrders = [
      {
        orderNumber: 'ORD-001001',
        scooterModel: 'Thunder X1',
        scooterColor: 'Electric Blue',
        amount: 899.99,
        status: OrderStatus.SHIPPED,
        expectedDeliveryDate: new Date('2024-02-15'),
        trackingNumber: 'TRK-123456789',
        shippingAddress: '123 Main St, City, State 12345',
      },
      {
        orderNumber: 'ORD-001002',
        scooterModel: 'Lightning Pro',
        scooterColor: 'Matte Black',
        amount: 1299.99,
        status: OrderStatus.CONFIRMED,
        expectedDeliveryDate: new Date('2024-02-20'),
        shippingAddress: '456 Oak Ave, City, State 12345',
      },
    ];

    // This would only be used for development/testing
    return mockOrders;
  }
}