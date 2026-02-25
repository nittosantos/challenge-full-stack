import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request = require('supertest');
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../src/prisma/prisma.module';
import { ProductsModule } from '../src/products/products.module';
import { PrismaService } from '../src/prisma/prisma.service';

const mockFakeStoreResponse = [
  {
    id: 1,
    title: 'Product 1',
    description: 'Description 1',
    price: 10,
    image: 'https://example.com/1.jpg',
  },
];

describe('ProductsController (e2e)', () => {
  let app: INestApplication;
  let fetchMock: jest.SpyInstance;

  const prisma = {
    productStock: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  beforeAll(async () => {
    fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockFakeStoreResponse),
    } as Response);

    prisma.productStock.findUnique.mockResolvedValue({ productId: 1, quantity: 5 });
    prisma.productStock.create.mockResolvedValue({ productId: 1, quantity: 5 });

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: ['.env', '../.env'],
        }),
        PrismaModule,
        ProductsModule,
      ],
    })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

    await app.init();
  });

  afterAll(async () => {
    fetchMock.mockRestore();
    await app.close();
  });

  describe('GET /products', () => {
    it('should return 200 and list of products', async () => {
      const res = await request(app.getHttpServer())
        .get('/products')
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
      expect(res.body[0]).toHaveProperty('id');
      expect(res.body[0]).toHaveProperty('name');
      expect(res.body[0]).toHaveProperty('description');
      expect(res.body[0]).toHaveProperty('price');
      expect(res.body[0]).toHaveProperty('stock');
      expect(res.body[0]).toHaveProperty('image');
    });
  });
});
