import { Test, TestingModule } from '@nestjs/testing';
import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ProductsService } from './products.service';
import { PrismaService } from '../prisma/prisma.service';

const mockFakeStoreProducts = [
  {
    id: 1,
    title: 'Produto 1',
    description: 'Descrição 1',
    price: 10,
    image: 'https://example.com/1.jpg',
  },
];

describe('ProductsService', () => {
  let service: ProductsService;
  let prisma: jest.Mocked<PrismaService>;
  let fetchMock: jest.SpyInstance;

  beforeEach(async () => {
    fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockFakeStoreProducts),
    } as Response);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: jest.fn().mockReturnValue('https://fakestoreapi.com'),
          },
        },
        {
          provide: PrismaService,
          useValue: {
            productStock: {
              findUnique: jest.fn(),
              create: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get(ProductsService);
    prisma = module.get(PrismaService);

    jest.clearAllMocks();
  });

  afterEach(() => {
    fetchMock.mockRestore();
  });

  describe('findAll', () => {
    it('should return normalized products with stock from database', async () => {
      (prisma.productStock.findUnique as jest.Mock).mockResolvedValue({ productId: 1, quantity: 5 });

      const result = await service.findAll();

      expect(fetchMock).toHaveBeenCalledWith('https://fakestoreapi.com/products');
      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: 1,
        name: 'Produto 1',
        description: 'Descrição 1',
        stock: 5,
        image: 'https://example.com/1.jpg',
      });
      expect(result[0].price).toBeCloseTo(55); // 10 * 5.5 USD_TO_BRL
    });

    it('should create stock when product does not exist in database', async () => {
      (prisma.productStock.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.productStock.create as jest.Mock).mockResolvedValue({ productId: 1, quantity: 5 });

      const result = await service.findAll();

      expect(prisma.productStock.create).toHaveBeenCalled();
      expect(result[0].stock).toBeGreaterThanOrEqual(1);
      expect(result[0].stock).toBeLessThanOrEqual(10);
    });

    it('should throw ServiceUnavailableException when API returns error', async () => {
      fetchMock.mockResolvedValueOnce({ ok: false, status: 500 } as Response);

      const promise = service.findAll();
      await expect(promise).rejects.toThrow(ServiceUnavailableException);
      await expect(promise).rejects.toThrow(/temporariamente indisponível/);
    });

    it('should throw ServiceUnavailableException when fetch fails', async () => {
      fetchMock.mockRejectedValueOnce(new Error('Network error'));

      await expect(service.findAll()).rejects.toThrow(ServiceUnavailableException);
    });
  });
});
