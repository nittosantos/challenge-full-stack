import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/services/api';
import { useCart } from '@/hooks/use-cart';
import { formatCurrency } from '@/lib/format';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

const checkoutSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('E-mail inválido'),
  address: z.string().min(5, 'Endereço deve ter pelo menos 5 caracteres'),
  paymentMethod: z.enum(['Pix', 'Cartão', 'Boleto']),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { items, getTotal, clearCart } = useCart();
  const { user } = useAuth();

  const form = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      address: '',
      paymentMethod: 'Pix',
    },
  });

  useEffect(() => {
    if (user?.name || user?.email) {
      form.reset({
        ...form.getValues(),
        name: user.name ?? '',
        email: user.email,
      });
    }
  }, [user?.name, user?.email]);

  const createOrder = useMutation({
    mutationFn: api.createOrder,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      clearCart();
      navigate({ to: '/order/$numero', params: { numero: String(data.numero) } });
    },
  });

  const errorMessage =
    createOrder.isError && createOrder.error instanceof Error
      ? createOrder.error.message
      : createOrder.isError
        ? 'Erro ao processar pedido. Tente novamente.'
        : null;

  const onSubmit = (data: CheckoutForm) => {
    if (items.length === 0) return;

    const itemWithoutStock = items.find(
      (item) => item.quantity > item.product.stock
    );
    if (itemWithoutStock) {
      toast.error(
        `O produto "${itemWithoutStock.product.name}" não possui estoque suficiente. Disponível: ${itemWithoutStock.product.stock}`
      );
      return;
    }

    createOrder.mutate({
      name: data.name,
      email: data.email,
      address: data.address,
      paymentMethod: data.paymentMethod,
      products: items.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
      })),
    });
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">
          Adicione itens ao carrinho para finalizar a compra.
        </p>
        <Button onClick={() => navigate({ to: '/' })}>Ver produtos</Button>
      </div>
    );
  }

  const total = getTotal();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Dados do pedido</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Nome</label>
                <Input
                  {...form.register('name')}
                  placeholder="Seu nome completo"
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-destructive mt-1">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">E-mail</label>
                <Input
                  {...form.register('email')}
                  type="email"
                  placeholder="seu@email.com"
                />
                {form.formState.errors.email && (
                  <p className="text-sm text-destructive mt-1">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Endereço</label>
                <Input
                  {...form.register('address')}
                  placeholder="Rua, número, bairro, cidade"
                />
                {form.formState.errors.address && (
                  <p className="text-sm text-destructive mt-1">
                    {form.formState.errors.address.message}
                  </p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Forma de pagamento
                </label>
                <select
                  {...form.register('paymentMethod')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="Pix">Pix</option>
                  <option value="Cartão">Cartão</option>
                  <option value="Boleto">Boleto</option>
                </select>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Resumo</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2">
                {items.map((item) => (
                  <li
                    key={item.product.id}
                    className="flex justify-between text-sm"
                  >
                    <span className="truncate max-w-[200px]">
                      {item.product.name} x {item.quantity}
                    </span>
                    <span>
                      {formatCurrency(item.product.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="text-xl font-bold pt-4 border-t">
                Total: {formatCurrency(total)}
              </p>
              <Button
                type="submit"
                className="w-full"
                disabled={createOrder.isPending}
              >
                {createOrder.isPending ? 'Processando...' : 'Confirmar pedido'}
              </Button>
              {errorMessage && (
                <p className="text-sm text-destructive">{errorMessage}</p>
              )}
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
