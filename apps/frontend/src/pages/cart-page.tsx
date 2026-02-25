import { Link } from '@tanstack/react-router';
import { toast } from 'sonner';
import { useCart } from '@/hooks/use-cart';
import { formatCurrency } from '@/lib/format';
import { IMAGE_PLACEHOLDER } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Minus, Plus, Trash2 } from 'lucide-react';

export function CartPage() {
  const { items, updateQuantity, removeItem, getTotal } = useCart();

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    const result = updateQuantity(productId, quantity);
    if (result.message) {
      toast.info(result.message);
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">Seu carrinho está vazio.</p>
        <Link to="/">
          <Button>Ver produtos</Button>
        </Link>
      </div>
    );
  }

  const total = getTotal();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Carrinho</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <Card key={item.product.id}>
              <CardContent className="p-4 flex gap-4">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-20 h-20 object-cover rounded"
                  onError={(e) => {
                    e.currentTarget.src = IMAGE_PLACEHOLDER;
                  }}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{item.product.name}</h3>
                  <p className="text-primary font-bold">
                    {formatCurrency(item.product.price)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Estoque: {item.product.stock}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      handleUpdateQuantity(item.product.id, item.quantity - 1)
                    }
                    aria-label="Diminuir quantidade"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 text-center">{item.quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      handleUpdateQuantity(item.product.id, item.quantity + 1)
                    }
                    disabled={item.quantity >= item.product.stock}
                    aria-label="Aumentar quantidade"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(item.product.id)}
                  className="text-destructive hover:text-destructive"
                  aria-label={`Remover ${item.product.name} do carrinho`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        <div>
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Resumo</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-2xl font-bold">
                Total: {formatCurrency(total)}
              </p>
              <Link to="/checkout" className="block">
                <Button className="w-full">Finalizar compra</Button>
              </Link>
              <Link to="/" className="block">
                <Button variant="outline" className="w-full">
                  Continuar comprando
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
