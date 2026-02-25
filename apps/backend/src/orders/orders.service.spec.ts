import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from './orders.service';
import { OrdersRepository } from './orders.repository';
import { CreateOrderDto } from './dto/create-order.dto';

describe('OrdersService', () => {
  let service: OrdersService;
  let repository: jest.Mocked<OrdersRepository>;

  const mockOrder = {
    id: 'order-1',
    numero: 1,
    name: 'João',
    email: 'joao@test.com',
    address: 'Rua X, 123',
    payment: 'Pix',
    userId: 'user-1',
    items: [
      { productId: 1, quantity: 2, price: 29.9 },
    ],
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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: OrdersRepository,
          useValue: {
            getNextNumero: jest.fn(),
            create: jest.fn(),
            findById: jest.fn(),
            findByNumero: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(OrdersService);
    repository = module.get(OrdersRepository);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create order and return numero and id', async () => {
      (repository.getNextNumero as jest.Mock).mockResolvedValue(1);
      (repository.create as jest.Mock).mockResolvedValue(mockOrder);

      const result = await service.create(createDto, 'user-1');

      expect(repository.getNextNumero).toHaveBeenCalled();
      expect(repository.create).toHaveBeenCalledWith(createDto, 1, 'user-1');
      expect(result).toEqual({ numero: 1, id: 'order-1' });
    });
  });

  describe('findOne', () => {
    it('should return order by id', async () => {
      (repository.findById as jest.Mock).mockResolvedValue(mockOrder);

      const result = await service.findOne('order-1');

      expect(repository.findById).toHaveBeenCalledWith('order-1');
      expect(result).toEqual(mockOrder);
    });

    it('should return null when order does not exist', async () => {
      (repository.findById as jest.Mock).mockResolvedValue(null);

      const result = await service.findOne('id-inexistente');

      expect(result).toBeNull();
    });
  });

  describe('findByNumero', () => {
    it('should return order by numero', async () => {
      (repository.findByNumero as jest.Mock).mockResolvedValue(mockOrder);

      const result = await service.findByNumero(1);

      expect(repository.findByNumero).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockOrder);
    });
  });
});
