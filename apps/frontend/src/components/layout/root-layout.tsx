import { useEffect } from 'react';
import { Outlet } from '@tanstack/react-router';
import { Link } from '@tanstack/react-router';
import { Toaster } from 'sonner';
import { ShoppingCart, LogOut, LogIn, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { useAuth } from '@/hooks/use-auth';
import { useCart } from '@/hooks/use-cart';
import { api } from '@/services/api';

export function RootLayout() {
  const { getItemCount } = useCart();
  const { isAuthenticated, logout, user, setUser } = useAuth();
  const itemCount = getItemCount();

  useEffect(() => {
    if (isAuthenticated() && !user?.name) {
      api
        .getMe()
        .then((me) => setUser({ id: me.id, email: me.email, name: me.name ?? undefined }))
        .catch(() => {});
    }
  }, [isAuthenticated, user?.name, setUser]);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold hover:opacity-80">
            Mini Loja
          </Link>
          <nav className="flex items-center gap-2">
            {isAuthenticated() && (
              <Link to="/orders">
                <Button variant="ghost">
                  <Package className="h-5 w-5" />
                  Meus pedidos
                </Button>
              </Link>
            )}
            {isAuthenticated() ? (
              <>
                <span className="text-sm text-muted-foreground hidden sm:inline">
                  Olá, {user?.name ?? user?.email?.split('@')[0] ?? 'usuário'}
                </span>
                <Button
                  variant="ghost"
                  onClick={logout}
                  aria-label="Deslogar"
                >
                  <LogOut className="h-5 w-5" />
                  Deslogar
                </Button>
              </>
            ) : (
              <Link to="/login">
                <Button variant="ghost">
                  <LogIn className="h-5 w-5" />
                  Login
                </Button>
              </Link>
            )}
            <Link to="/cart">
              <Button
                variant="outline"
                size="icon"
                className="relative"
                aria-label={`Carrinho${itemCount > 0 ? ` com ${itemCount} itens` : ''}`}
              >
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Button>
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <Outlet />
      </main>

      <Toaster richColors position="top-right" />

      <footer className="border-t py-4 text-center text-sm text-muted-foreground">
        Desafio Tecprime - Mini sistema de compras
      </footer>
    </div>
  );
}
