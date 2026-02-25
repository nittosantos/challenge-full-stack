export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  price: number;
}

export interface CreateOrderPayload {
  name: string;
  email: string;
  address: string;
  paymentMethod: 'Pix' | 'Cartão' | 'Boleto';
  products: OrderItem[];
}

export interface OrderResponse {
  numero: number;
  id: string;
}

export interface OrderDetail {
  id: string;
  numero: number;
  name: string;
  email: string;
  address: string;
  payment: string;
  createdAt: string;
  items: {
    id: string;
    productId: number;
    productName: string;
    quantity: number;
    price: string;
  }[];
}
