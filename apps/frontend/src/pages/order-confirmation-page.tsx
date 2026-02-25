import { useParams, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { formatCurrency } from '@/lib/format';
import { LoadingSpinner } from '@/components/common/loading-spinner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';

export function OrderConfirmationPage() {
  const { numero } = useParams({ from: '/order/$numero' });
  const orderNumero = Number(numero);
  const isValidNumero = !isNaN(orderNumero) && orderNumero > 0;

  const { data: order, isLoading, error } = useQuery({
    queryKey: ['order', numero],
    queryFn: () => api.getOrderByNumero(orderNumero),
    enabled: !!numero && isValidNumero,
  });

  if (!numero || !isValidNumero) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive mb-4">Número de pedido inválido.</p>
        <Link to="/">
          <Button>Voltar aos produtos</Button>
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <LoadingSpinner message="Carregando pedido..." />;
  }

  if (error || !order) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive mb-4">Pedido não encontrado.</p>
        <Link to="/">
          <Button>Voltar aos produtos</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">Pedido confirmado!</h1>
        <p className="text-muted-foreground">
          Número do pedido: <strong className="text-foreground">{order.numero}</strong>
        </p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Detalhes do pedido</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">Cliente</p>
            <p className="font-medium">{order.name}</p>
            <p className="text-sm">{order.email}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Endereço</p>
            <p>{order.address}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Pagamento</p>
            <p>{order.payment}</p>
          </div>
          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground mb-2">Itens</p>
            <ul className="space-y-2">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between">
                  <span>
                    {(item.productName && item.productName !== 'Produto'
                      ? item.productName
                      : `Produto #${item.productId}`)}{' '}
                    x {item.quantity}
                  </span>
                  <span>
                    {formatCurrency(Number(item.price))}
                  </span>
                </li>
              ))}
            </ul>
            <p className="font-bold mt-4 pt-4 border-t">
              Total:{' '}
              {formatCurrency(
                order.items.reduce(
                  (s, i) => s + Number(i.price) * i.quantity,
                  0
                )
              )}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link to="/orders">
          <Button>Ver meus pedidos</Button>
        </Link>
        <Link to="/">
          <Button variant="outline">Continuar comprando</Button>
        </Link>
      </div>
    </div>
  );
}
