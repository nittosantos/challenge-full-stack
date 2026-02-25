import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { formatCurrency } from '@/lib/format';
import { LoadingSpinner } from '@/components/common/loading-spinner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Package } from 'lucide-react';

export function MyOrdersPage() {
  const { data: orders, isLoading, error } = useQuery({
    queryKey: ['my-orders'],
    queryFn: api.getMyOrders,
  });

  if (isLoading) {
    return <LoadingSpinner message="Carregando pedidos..." />;
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive mb-4">Erro ao carregar pedidos.</p>
        <Link to="/">
          <Button>Voltar aos produtos</Button>
        </Link>
      </div>
    );
  }

  if (!orders?.length) {
    return (
      <div className="text-center py-12">
        <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">Nenhum pedido ainda</h1>
        <p className="text-muted-foreground mb-6">
          Faça sua primeira compra para ver seus pedidos aqui.
        </p>
        <Link to="/">
          <Button>Ver produtos</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Meus pedidos</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <h2 className="font-semibold">Pedido #{order.numero}</h2>
                <p className="text-sm text-muted-foreground">
                  {new Date(order.createdAt).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              <Link to="/order/$numero" params={{ numero: String(order.numero) }}>
                <Button variant="outline" size="sm">
                  Ver detalhes
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Total:{' '}
                {formatCurrency(
                  order.items.reduce(
                    (s, i) => s + Number(i.price) * i.quantity,
                    0
                  )
                )}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
