import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/user.decorator';
import type { JwtUser } from '../auth/user.decorator';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() dto: CreateOrderDto, @CurrentUser() user: JwtUser) {
    return this.ordersService.create(dto, user.id);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  async findMyOrders(@CurrentUser() user: JwtUser) {
    return this.ordersService.findByUserId(user.id);
  }

  @Get('numero/:numero')
  async findByNumero(@Param('numero', ParseIntPipe) numero: number) {
    const order = await this.ordersService.findByNumero(numero);
    if (!order) {
      throw new NotFoundException('Pedido não encontrado');
    }
    return order;
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const order = await this.ordersService.findOne(id);
    if (!order) {
      throw new NotFoundException('Pedido não encontrado');
    }
    return order;
  }
}
