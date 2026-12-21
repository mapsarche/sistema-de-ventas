import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(orderData: CreateOrderDto) {
    let userId = Number(orderData.userId);

    if (userId) {
      const exists = await this.userRepository.findOne({ where: { id: userId } as any });
      if (!exists) userId = 0;
    }

    if (!userId) {
      const [firstUser] = await this.userRepository.find({ take: 1 });
      userId = Number(firstUser?.id ?? 0);
    }

    const order = this.orderRepository.create({
      fecha: orderData.fecha ? new Date(orderData.fecha) : new Date(),
      total: Number(orderData.total) || 0,
      estado: orderData.estado || 'PENDIENTE',
      ...(userId ? { user: { id: userId } as any } : {}),
    } as any);

    return await this.orderRepository.save(order);
  }

  async findAll() {
    return await this.orderRepository.find({
      relations: ['user'],
      order: { id: 'DESC' },
    });
  }

  async update(id: number, orderData: UpdateOrderDto) {
    const order = await this.orderRepository.findOneBy({ id });
    if (!order) throw new NotFoundException(`Pedido #${id} no encontrado`);
    Object.assign(order, orderData);
    return await this.orderRepository.save(order);
  }

  async remove(id: number) {
    const order = await this.orderRepository.findOneBy({ id });
    if (!order) throw new NotFoundException(`Pedido #${id} no encontrado`);
    return await this.orderRepository.remove(order);
  }
}