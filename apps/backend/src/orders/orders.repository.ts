import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersRepository {
  constructor(private prisma: PrismaService) {}

  async getNextNumero(): Promise<number> {
    const result = await this.prisma.order.aggregate({
      _max: { numero: true },
    });
    return (result._max.numero ?? 0) + 1;
  }

  async create(dto: CreateOrderDto, numero: number, userId?: string) {
    return this.prisma.$transaction(async (tx) => {
      for (const item of dto.products) {
        const stock = await tx.productStock.findUnique({
          where: { productId: item.productId },
        });

        if (!stock) {
          throw new BadRequestException(
            `Produto #${item.productId} não encontrado no catálogo`,
          );
        }

        if (stock.quantity < item.quantity) {
          throw new BadRequestException(
            `Produto #${item.productId} não possui estoque suficiente. Disponível: ${stock.quantity}, solicitado: ${item.quantity}`,
          );
        }
      }

      for (const item of dto.products) {
        await tx.productStock.update({
          where: { productId: item.productId },
          data: { quantity: { decrement: item.quantity } },
        });
      }

      return tx.order.create({
        data: {
          numero,
          userId: userId ?? undefined,
          name: dto.name,
          email: dto.email,
          address: dto.address,
          payment: dto.paymentMethod,
          items: {
            create: dto.products.map((p) => ({
              productId: p.productId,
              productName: p.productName,
              quantity: p.quantity,
              price: p.price,
            })),
          },
        },
        include: {
          items: true,
        },
      });
    });
  }

  async findById(id: string) {
    return this.prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });
  }

  async findByNumero(numero: number) {
    return this.prisma.order.findUnique({
      where: { numero },
      include: {
        items: true,
      },
    });
  }

  async findByUserId(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
