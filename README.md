<h1 align="center">🍔 Chapa PDV</h1>

<p align="center">
  Ponto de venda <strong>web</strong> para hamburgueria — balcão, mesas, delivery, fila da cozinha, comanda impressa e dashboard de vendas.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js_14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js"/>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/Drizzle_ORM-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black" alt="Drizzle ORM"/>
  <img src="https://img.shields.io/badge/Redux_Toolkit-764ABC?style=for-the-badge&logo=redux&logoColor=white" alt="Redux Toolkit"/>
  <img src="https://img.shields.io/badge/styled--components-DB7093?style=for-the-badge&logo=styled-components&logoColor=white" alt="styled-components"/>
</p>

<p align="center">
  <a href="https://chapa-pdv.vercel.app"><strong>▶ Ver demonstração online</strong></a>
</p>

![Dashboard](./docs/dashboard.png)

## ✨ Funcionalidades

| Módulo | O que faz |
|---|---|
| **Caixa (PDV)** | Grade de produtos com busca (atalho <kbd>/</kbd>) e filtro por categoria; carrinho com quantidade e observação por item; pedidos de **balcão**, **mesa** e **delivery**; PIX, dinheiro (com cálculo de troco), crédito e débito; desconto e taxa de entrega |
| **Delivery** | Busca de clientes pelo telefone com autocompletar; endereço, bairro e referência salvos para os próximos pedidos |
| **Pedidos / cozinha** | Quadro em colunas (Recebido → Preparando → Pronto → Em entrega) com atualização automática, alerta de pedido atrasado, cancelamento e histórico com filtros |
| **Comanda** | Cupom pronto para impressora térmica de **80mm**, com itens, observações, pagamento e dados de entrega |
| **Produtos** | Cadastro de produtos e categorias, preço, imagem opcional, destaque “mais pedido” e disponibilidade no caixa |
| **Dashboard** | Faturamento, pedidos, ticket médio e cancelamentos com comparação ao período anterior; vendas por dia e por horário; mais vendidos; formas de pagamento e canais de venda |
| **Acesso** | Login com sessão JWT em cookie *httpOnly*, perfis **Admin**, **Operador** e **Demo** com permissões diferentes |
| **Responsivo** | Funciona em desktop, tablet (carrinho vira gaveta) e celular (menu inferior) |

<p align="center">
  <img src="./docs/caixa.png" width="49%" alt="Caixa"/>
  <img src="./docs/pedidos.png" width="49%" alt="Fila de pedidos"/>
</p>
<p align="center">
  <img src="./docs/produtos.png" width="49%" alt="Produtos"/>
  <img src="./docs/login.png" width="49%" alt="Login"/>
</p>

## 🧱 Arquitetura

Aplicação **full-stack em um único projeto Next.js** (App Router): as telas consomem uma API REST própria em `src/app/api`, que acessa o PostgreSQL via Drizzle ORM.

```
src/
├── app/
│   ├── (app)/            # Telas autenticadas: dashboard, caixa, pedidos, produtos
│   ├── api/              # API REST: auth, produtos, categorias, clientes, pedidos, dashboard, cron
│   ├── comanda/[id]/     # Cupom de impressão (server component)
│   └── login/
├── components/           # UI, caixa, pedidos, produtos, dashboard
├── db/                   # Schema Drizzle, conexão e dados de demonstração
├── lib/                  # Sessão JWT, validação (Zod), formatação, constantes
├── store/                # Carrinho (Redux Toolkit)
└── middleware.ts         # Protege páginas e rotas da API
drizzle/                  # Migrations SQL versionadas
scripts/                  # migrate.ts e seed.ts
```

Decisões que valem destacar:

- **Preços calculados no servidor** — o caixa envia só produto e quantidade; subtotal, taxa, desconto e total são recalculados a partir do banco dentro de uma transação.
- **Histórico preservado** — o item do pedido guarda nome e preço do momento da venda; produto já vendido é desativado em vez de excluído.
- **Fuso horário** — relatórios agrupam por dia/hora em `America/Sao_Paulo`, independente do fuso do servidor.
- **Validação nas duas pontas** com Zod (formulários e API).

## 🚀 Rodando localmente

Pré-requisitos: **Node.js 20+** e **Docker** (ou um PostgreSQL 14+ instalado).

```bash
# 1. Instale as dependências
npm install

# 2. Suba o PostgreSQL
docker compose up -d

# 3. Configure o ambiente
cp .env.example .env

# 4. Crie as tabelas e os dados de exemplo
npm run db:setup

# 5. Inicie
npm run dev
```

Acesse **http://localhost:3000** e entre com:

| Usuário | Senha | Perfil |
|---|---|---|
| `admin` | `admin123` | Administrador (acesso total) |
| — | botão **Entrar como demonstração** | Demo (não exclui produtos/categorias) |

### Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build e servidor de produção |
| `npm run db:setup` | Aplica migrations e popula dados (idempotente) |
| `npm run db:seed -- --pedidos` | Regera o histórico de pedidos de exemplo |
| `npm run db:generate` | Gera nova migration após alterar `src/db/schema.ts` |
| `npm run db:studio` | Abre o Drizzle Studio para inspecionar o banco |

## ☁️ Deploy (Vercel + Neon)

1. Crie um banco gratuito no [Neon](https://neon.tech) e copie a *connection string*.
2. Importe o repositório na [Vercel](https://vercel.com/new).
3. Em **Environment Variables**, cadastre:

   | Variável | Valor |
   |---|---|
   | `DATABASE_URL` | connection string do Neon |
   | `JWT_SECRET` | texto longo e aleatório |
   | `CRON_SECRET` | outro texto aleatório |
   | `DEMO_MODE` | `true` para a demonstração pública |
   | `ADMIN_PASSWORD` | senha do usuário `admin` |

4. Faça o deploy. O script `vercel-build` aplica as migrations e o seed automaticamente.

Com `DEMO_MODE=true`, um **Vercel Cron** diário (`vercel.json`) restaura o cardápio e gera pedidos recentes, para a demonstração estar sempre limpa e com o dashboard atualizado. **Não ative em uma instalação com dados reais.**

## 📱 Mobile

<p align="center"><img src="./docs/mobile.png" width="280" alt="Versão mobile"/></p>

## 🙏 Créditos

Inspirado no projeto [PDV-Hamburgueria](https://github.com/Tiago-Silva/PDV-Hamburgueria), de [Tiago Silva](https://github.com/Tiago-Silva) (MIT). Esta versão foi reescrita como aplicação web full-stack, com backend, banco de dados e novos módulos.

## 📄 Licença

MIT — veja [LICENSE](./LICENSE).

---

Feito por [Marcus Guarani](https://www.linkedin.com/in/marcusguarani) · [marcusguarani.com.br](https://marcusguarani.com.br)
