import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request = require('supertest');
import * as bcrypt from 'bcrypt';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('OrdersController (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  const prisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    order: {
      aggregate: jest.fn(),
      findUnique: jest.fn(),
    },
    productStock: {
      findUnique: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeAll(async () => {
    const mockTx = {
      productStock: {
        findUnique: jest.fn().mockResolvedValue({ productId: 1, quantity: 10 }),
        update: jest.fn().mockResolvedValue(undefined),
      },
      order: {
        create: jest.fn().mockResolvedValue({
          id: 'order-123',
          numero: 1,
          name: 'João',
          email: 'joao@test.com',
          address: 'Rua X, 123',
          payment: 'Pix',
          items: [],
        }),
      },
    };
    prisma.$transaction.mockImplementation((fn: (tx: typeof mockTx) => Promise<unknown>) =>
      fn(mockTx),
    );
    prisma.order.aggregate.mockResolvedValue({ _max: { numero: null } });
    prisma.order.findUnique.mockResolvedValue({
      id: 'order-123',
      numero: 1,
      name: 'João',
      email: 'joao@test.com',
      address: 'Rua X, 123',
      payment: 'Pix',
      items: [],
    });

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

    await app.init();

    const hashedPassword = bcrypt.hashSync('senha123', 10);
    const jwtUser = { id: 'user-1', email: 'joao@test.com', name: 'João' };
    prisma.user.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValue({ ...jwtUser, password: hashedPassword });
    prisma.user.create.mockResolvedValue({
      id: 'user-1',
      name: 'João',
      email: 'joao@test.com',
      password: 'hashed',
    });

    const loginRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'João',
        email: 'joao@test.com',
        password: 'senha123',
      });
    accessToken = loginRes.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  const validOrderPayload = {
    name: 'João',
    email: 'joao@test.com',
    address: 'Rua X, 123',
    paymentMethod: 'Pix',
    products: [{ productId: 1, productName: 'Produto Teste', quantity: 2, price: 29.9 }],
  };

  describe('POST /orders', () => {
    it('should return 401 when no token is provided', async () => {
      await request(app.getHttpServer())
        .post('/orders')
        .send(validOrderPayload)
        .expect(401);
    });

    it('should return 201 and order number when token is valid', async () => {
      const res = await request(app.getHttpServer())
        .post('/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(validOrderPayload)
        .expect(201);

      expect(res.body).toHaveProperty('numero');
      expect(res.body).toHaveProperty('id');
    });

    it('should return 400 when payload is invalid', async () => {
      await request(app.getHttpServer())
        .post('/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'João',
          email: 'invalid',
          address: 'Rua X',
          paymentMethod: 'invalid',
          products: [],
        })
        .expect(400);
    });
  });

  describe('GET /orders/:id', () => {
    it('should return 200 and order when found', async () => {
      const res = await request(app.getHttpServer())
        .get('/orders/order-123')
        .expect(200);

      expect(res.body).toHaveProperty('id', 'order-123');
      expect(res.body).toHaveProperty('numero');
    });

    it('should return 404 when order not found', async () => {
      prisma.order.findUnique.mockResolvedValueOnce(null);

      await request(app.getHttpServer())
        .get('/orders/non-existent-id')
        .expect(404);
    });
  });
});
