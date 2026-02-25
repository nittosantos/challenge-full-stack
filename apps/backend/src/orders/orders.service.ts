import { Injectable } from '@nestjs/common';
import { OrdersRepository } from './orders.repository';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(private repository: OrdersRepository) {}

  async create(dto: CreateOrderDto, userId: string) {
    const proximoNumero = await this.repository.getNextNumero();
    const order = await this.repository.create(dto, proximoNumero, userId);

    return {
      numero: order.numero,
      id: order.id,
    };
  }

  async findOne(id: string) {
    return this.repository.findById(id);
  }

  async findByNumero(numero: number) {
    return this.repository.findByNumero(numero);
  }

  async findByUserId(userId: string) {
    return this.repository.findByUserId(userId);
  }
}
