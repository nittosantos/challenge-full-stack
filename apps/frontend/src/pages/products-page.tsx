import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/services/api';
import { formatCurrency } from '@/lib/format';
import { IMAGE_PLACEHOLDER } from '@/lib/constants';
import { useCart } from '@/hooks/use-cart';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/common/loading-spinner';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ShoppingCart } from 'lucide-react';

export function ProductsPage() {
  const { addItem } = useCart();

  const { data: products, isLoading, error } = useQuery({
    queryKey: ['products'],
    queryFn: api.getProducts,
  });

  const handleAddItem = (product: NonNullable<typeof products>[number]) => {
    const result = addItem(product);
    if (!result.success) {
      toast.error(result.message ?? 'Não foi possível adicionar');
    } else if (result.message) {
      toast.info(result.message);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Carregando produtos..." />;
  }

  if (error) {
    return (
      <div className="text-center py-12 text-destructive">
        Erro ao carregar produtos. Tente novamente.
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Produtos</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products?.map((product) => (
          <Card key={product.id} className="flex flex-col overflow-hidden">
            <div className="aspect-square bg-muted overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = IMAGE_PLACEHOLDER;
                }}
              />
            </div>
            <CardHeader className="flex-1">
              <h2 className="font-semibold line-clamp-2">{product.name}</h2>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {product.description}
              </p>
              <p className="text-lg font-bold text-primary mt-2">
                {formatCurrency(product.price)}
              </p>
              <p className="text-xs text-muted-foreground">
                Estoque: {product.stock}
              </p>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full"
                onClick={() => handleAddItem(product)}
                disabled={product.stock === 0}
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                Adicionar ao carrinho
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
