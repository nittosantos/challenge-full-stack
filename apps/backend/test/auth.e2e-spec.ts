import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request = require('supertest');
import * as bcrypt from 'bcrypt';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from '../src/auth/auth.module';
import { PrismaModule } from '../src/prisma/prisma.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  const prisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: ['.env', '../.env'],
        }),
        PrismaModule,
        AuthModule,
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
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /auth/register', () => {
    it('should return 400 when data is invalid', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/register')
        .send({ name: 'J', email: 'invalido', password: '123' })
        .expect(400);

      expect(res.body.message).toBeDefined();
    });

    it('should return 201 and token when registration is valid', async () => {
      const mockUser = {
        id: 'user-1',
        name: 'João',
        email: 'joao@test.com',
        password: 'hashed',
      };
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue(mockUser);

      const res = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'João',
          email: 'joao@test.com',
          password: 'senha123',
        })
        .expect(201);

      expect(res.body).toHaveProperty('accessToken');
      expect(res.body).toHaveProperty('user');
      expect(res.body.user).toHaveProperty('id');
      expect(res.body.user).toHaveProperty('email');
    });

    it('should return 409 when email already exists', async () => {
      const existingUser = {
        id: 'user-1',
        name: 'João',
        email: 'joao@test.com',
        password: 'hashed',
      };
      prisma.user.findUnique.mockResolvedValue(existingUser);

      const res = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'João',
          email: 'joao@test.com',
          password: 'senha123',
        })
        .expect(409);

      expect(res.body.message).toContain('cadastrado');
      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });

  describe('POST /auth/login', () => {
    it('should return 400 when data is invalid', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'invalido', password: '123' })
        .expect(400);
    });

    it('should return 201 and token when credentials are valid', async () => {
      const hashedPassword = bcrypt.hashSync('senha123', 10);
      const mockUser = {
        id: 'user-1',
        name: 'João',
        email: 'joao@test.com',
        password: hashedPassword,
      };
      prisma.user.findUnique.mockResolvedValue(mockUser);

      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'joao@test.com', password: 'senha123' })
        .expect(201);

      expect(res.body).toHaveProperty('accessToken');
      expect(res.body).toHaveProperty('user');
    });
  });
});
