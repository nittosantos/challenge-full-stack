import { useState } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { api } from '@/services/api';
import { useAuth } from '@/hooks/use-auth';
import { useCart } from '@/hooks/use-cart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

const registerSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuth();
  const { hasItems: hasItemsInCart } = useCart();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setError(null);
    try {
      const res = await api.register(data.name, data.email, data.password);
      setAuth(res.accessToken, res.user);
      toast.success('Conta criada com sucesso!');
      navigate({ to: hasItemsInCart ? '/checkout' : '/' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao cadastrar';
      setError(message);
      toast.error(message);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-bold">Cadastrar</h1>
          <p className="text-muted-foreground text-sm">
            {hasItemsInCart
              ? 'Crie sua conta para finalizar compras'
              : 'Crie sua conta para continuar comprando'}
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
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
              <label className="text-sm font-medium mb-2 block">Senha</label>
              <Input
                {...form.register('password')}
                type="password"
                placeholder="••••••••"
              />
              {form.formState.errors.password && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? 'Cadastrando...' : 'Cadastrar'}
            </Button>
          </form>
          <p className="text-sm text-muted-foreground mt-4 text-center">
            Já tem conta?{' '}
            <Link to="/login" className="text-primary hover:underline">
              Entrar
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
