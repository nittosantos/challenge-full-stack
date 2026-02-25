# Mini sistema de compras online

Solução do desafio técnico Tecprime. Um e-commerce básico com listagem de produtos, carrinho, checkout e autenticação.

---

## Como rodar

### Pré-requisitos

- Node 18+
- pnpm
- Docker (para o Postgres)

### Passo a passo

1. **Suba o banco:**

```bash
pnpm docker:up
```

2. **Configure as variáveis de ambiente:**

Copie o `.env.example` (da raiz) para `.env` na raiz e para `apps/backend/.env`. Os valores padrão já funcionam se o Postgres estiver rodando na porta 5432.

3. **Instale as dependências e rode as migrations:**

```bash
pnpm install
pnpm db:migrate
```

4. **Suba backend e frontend:**

```bash
pnpm dev
```

O backend fica em `http://localhost:3333` e o frontend em `http://localhost:5173`.

### Comandos úteis

| Comando | O que faz |
|---------|-----------|
| `pnpm dev` | Sobe backend e frontend em paralelo |
| `pnpm test` | Testes unitários (backend + frontend) |
| `pnpm test:backend` | Testes unitários do backend |
| `pnpm test:frontend` | Testes unitários do frontend |
| `pnpm test:e2e` | Testes e2e (backend) |
| `pnpm build` | Build de tudo |
| `pnpm docker:down` | Para o Postgres |

**Para parar o `pnpm dev`:** use `Ctrl+C` no terminal. Se a porta 3333 ficar ocupada, rode `netstat -ano | findstr :3333` para achar o PID e `taskkill //PID <pid> //F` para encerrar (no Git Bash use `//PID` e `//F`).

---

## Stack

**Backend:** NestJS, Prisma 7, PostgreSQL, JWT (Passport), Pino para logs, class-validator  
**Frontend:** React 19, Vite, TanStack Router, TanStack Query, Zustand, Tailwind, shadcn/ui, React Hook Form + Zod  
**Monorepo:** pnpm workspaces

---

## Decisões técnicas

**Monorepo com pnpm** — Mantém backend e frontend no mesmo repo, com scripts centralizados. O pnpm é mais enxuto e rápido que npm/yarn.

**Prisma 7** — ORM com tipagem forte e migrations declarativas. A camada de repository no backend isola o Prisma dos services, o que facilita testes e futuras trocas.

**Estoque persistido** — O FakeStore retorna produtos em USD e sem estoque. Aqui, o backend normaliza para BRL, persiste um estoque (1–10) por produto e faz a baixa em transação no checkout. Assim o estoque é real e consistente.

**JWT no checkout** — O `POST /orders` exige login. O frontend redireciona para `/login` se o usuário não estiver autenticado. Dá para remover o guard e deixar o checkout público, mas a ideia foi mostrar o fluxo protegido.

**TanStack Router (file-based)** — Rotas definidas por arquivos em vez de um objeto gigante. Fica mais fácil de navegar e escalar.

**Zustand no carrinho** — Estado global simples, sem boilerplate. O carrinho vive no Zustand e valida estoque antes do checkout.

**Testes** — 22 unitários no backend (Auth, Orders, Products), 39 no frontend (formatCurrency, cart-store, auth-store, LoadingSpinner, ThemeToggle, useAuth, useCart, CartPage) e 11 e2e cobrindo os fluxos críticos. Os e2e usam Prisma mockado para não depender de banco em CI.

---

## O que eu faria com mais tempo

- **Testes e2e com banco real** — Hoje o Prisma é mockado. Um Postgres de teste em Docker tornaria os e2e mais fiéis ao ambiente real.

- **Ampliar cenários críticos com e2e** — Cobrir mais fluxos críticos com testes e2e (incluindo e2e no frontend com Playwright ou Cypress para validar o fluxo completo na interface).

- **Paginação nos produtos** — A listagem traz tudo de uma vez. Paginação ou infinite scroll ajudariam com muitos itens.

- **Busca e filtros** — Filtro por categoria e busca por nome fariam bastante diferença na UX.

- **Refresh token** — O JWT expira em 7 dias. Um refresh token melhoraria a experiência em sessões longas.

- **Rate limiting** — Proteção básica contra abuso nas rotas de auth e orders.

- **Docker Compose completo** — Incluir backend e frontend no compose para subir tudo com um comando.

---

## Estrutura do projeto

```
apps/
  backend/     # API NestJS
  frontend/    # React + Vite
packages/      # (shared, se precisar no futuro)
```

A API expõe: `GET /products`, `POST /auth/register`, `POST /auth/login`, `GET /auth/me` (protegido), `POST /orders` (protegido), `GET /orders/my` (protegido — lista pedidos do usuário), `GET /orders/:id`, `GET /orders/numero/:numero`, `GET /health`.
