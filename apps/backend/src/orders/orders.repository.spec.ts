import { Test, TestingModule } from '@nestjs/testing';
import { OrdersRepository } from './orders.repository';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

describe('OrdersRepository', () => {
  let repository: OrdersRepository;
  let prisma: {
    order: { aggregate: jest.Mock; findUnique: jest.Mock };
    $transaction: jest.Mock;
  };

  const createDto: CreateOrderDto = {
    name: 'João',
    email: 'joao@test.com',
    address: 'Rua X, 123',
    paymentMethod: 'Pix',
    products: [
      { productId: 1, productName: 'Produto Teste', quantity: 2, price: 29.9 },
    ],
  };

  const mockOrder = {
    id: 'order-1',
    numero: 1,
    name: 'João',
    email: 'joao@test.com',
    address: 'Rua X, 123',
    payment: 'Pix',
    items: [],
  };

  beforeEach(async () => {
    const mockTx = {
      productStock: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      order: {
        create: jest.fn().mockResolvedValue(mockOrder),
      },
    };

    prisma = {
      order: {
        aggregate: jest.fn(),
        findUnique: jest.fn(),
      },
      $transaction: jest.fn((fn: (tx: typeof mockTx) => Promise<unknown>) => fn(mockTx)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersRepository,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    repository = module.get(OrdersRepository);
    jest.clearAllMocks();
  });

  describe('getNextNumero', () => {
    it('should return 1 when there are no orders', async () => {
      (prisma.order.aggregate as jest.Mock).mockResolvedValue({ _max: { numero: null } });

      const result = await repository.getNextNumero();

      expect(result).toBe(1);
    });

    it('should return next numero when orders exist', async () => {
      (prisma.order.aggregate as jest.Mock).mockResolvedValue({ _max: { numero: 5 } });

      const result = await repository.getNextNumero();

      expect(result).toBe(6);
    });
  });

  describe('create', () => {
    it('should create order successfully when stock is available', async () => {
      const mockTx = {
        productStock: {
          findUnique: jest.fn().mockResolvedValue({ productId: 1, quantity: 10 }),
          update: jest.fn().mockResolvedValue(undefined),
        },
        order: {
          create: jest.fn().mockResolvedValue(mockOrder),
        },
      };
      (prisma.$transaction as jest.Mock).mockImplementation((fn) => fn(mockTx));

      const result = await repository.create(createDto, 1, 'user-1');

      expect(result).toEqual(mockOrder);
      expect(mockTx.productStock.findUnique).toHaveBeenCalledWith({
        where: { productId: 1 },
      });
      expect(mockTx.order.create).toHaveBeenCalled();
    });

    it('should throw BadRequestException when product does not exist in catalog', async () => {
      const mockTx = {
        productStock: {
          findUnique: jest.fn().mockResolvedValue(null),
          update: jest.fn(),
        },
        order: { create: jest.fn() },
      };
      (prisma.$transaction as jest.Mock).mockImplementation((fn) => fn(mockTx));

      await expect(repository.create(createDto, 1, 'user-1')).rejects.toThrow(
        'Produto #1 não encontrado no catálogo',
      );
      expect(mockTx.order.create).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when stock is insufficient', async () => {
      const mockTx = {
        productStock: {
          findUnique: jest.fn().mockResolvedValue({ productId: 1, quantity: 1 }),
          update: jest.fn(),
        },
        order: { create: jest.fn() },
      };
      (prisma.$transaction as jest.Mock).mockImplementation((fn) => fn(mockTx));

      await expect(repository.create(createDto, 1, 'user-1')).rejects.toThrow(
        /não possui estoque suficiente/,
      );
      expect(mockTx.order.create).not.toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('should return order with items', async () => {
      (prisma.order.findUnique as jest.Mock).mockResolvedValue(mockOrder);

      const result = await repository.findById('1');

      expect(prisma.order.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
        include: { items: true },
      });
      expect(result).toEqual(mockOrder);
    });
  });

  describe('findByNumero', () => {
    it('should return order by numero', async () => {
      (prisma.order.findUnique as jest.Mock).mockResolvedValue(mockOrder);

      const result = await repository.findByNumero(1);

      expect(prisma.order.findUnique).toHaveBeenCalledWith({
        where: { numero: 1 },
        include: { items: true },
      });
      expect(result).toEqual(mockOrder);
    });
  });
});
