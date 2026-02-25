import {
  Injectable,
  ServiceUnavailableException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';

export interface ProductResponse {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
}

interface FakeStoreProduct {
  id: number;
  title: string;
  description: string;
  price: number;
  image: string;
}

const ESTOQUE_MIN = 1;
const ESTOQUE_MAX = 10;

function randomStock(): number {
  return Math.floor(Math.random() * (ESTOQUE_MAX - ESTOQUE_MIN + 1)) + ESTOQUE_MIN;
}

@Injectable()
export class ProductsService {
  private readonly apiUrl: string;
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
  ) {
    this.apiUrl = this.config.getOrThrow<string>('FAKE_STORE_API_URL');
  }

  async findAll(): Promise<ProductResponse[]> {
    try {
      const response = await fetch(`${this.apiUrl}/products`);

      if (!response.ok) {
        this.logger.warn(
          { status: response.status, url: this.apiUrl },
          'FakeStore API retornou erro',
        );
        throw new ServiceUnavailableException(
          'Serviço de produtos temporariamente indisponível. Tente novamente em alguns instantes.',
        );
      }

      const data: FakeStoreProduct[] = await response.json();
      const USD_TO_BRL = 5.5;

      const productsWithStock = await Promise.all(
        data.map(async (product) => {
          let estoque: number;

          const existing = await this.prisma.productStock.findUnique({
            where: { productId: product.id },
          });

          if (existing) {
            estoque = existing.quantity;
          } else {
            estoque = randomStock();
            await this.prisma.productStock.create({
              data: { productId: product.id, quantity: estoque },
            });
          }

          return {
            id: product.id,
            name: product.title,
            description: product.description,
            price: Math.round(product.price * USD_TO_BRL * 100) / 100,
            stock: estoque,
            image: product.image,
          };
        }),
      );

      return productsWithStock;
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        throw error;
      }
      this.logger.error(
        { error: error instanceof Error ? error.message : String(error) },
        'Erro ao consumir FakeStore API',
      );
      throw new ServiceUnavailableException(
        'Serviço de produtos temporariamente indisponível. Tente novamente em alguns instantes.',
      );
    }
  }
}
