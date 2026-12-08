<h1 align="center">🍔 Chapa PDV</h1>

<p align="center">
  Ponto de venda desktop para hamburgueria — pedidos no balcão, delivery e acompanhamento de status em tempo real.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js"/>
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React"/>
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Tauri-24C8DB?style=for-the-badge&logo=tauri&logoColor=white" alt="Tauri"/>
  <img src="https://img.shields.io/badge/Redux-764ABC?style=for-the-badge&logo=redux&logoColor=white" alt="Redux"/>
  <img src="https://img.shields.io/badge/styled--components-DB7093?style=for-the-badge&logo=styled-components&logoColor=white" alt="styled-components"/>
</p>

<p align="center">
  <img src="./public/tela.png" width="380" alt="Tela de pedidos"/>
  <img src="./public/tela01.png" width="380" alt="Tela de delivery"/>
</p>

## 📋 Sobre

O **Chapa PDV** é um aplicativo desktop (Windows, macOS e Linux) para o caixa de uma hamburgueria. A interface é feita em Next.js e empacotada como app nativo com Tauri, o que deixa o executável leve e rápido.

### Funcionalidades

- 🔐 Login de operador com autenticação JWT
- 🛒 Montagem de pedidos no **balcão** (BoxFront), com carrinho e totalizadores
- 🛵 Tela de **delivery**
- 📦 Acompanhamento de pedidos por status: Recebido → Preparado → Pronto → Enviado → Entregue / Finalizado / Cancelado
- 💳 Seleção de forma de pagamento
- 🪟 App desktop com barra de título própria (Tauri)

## 🧱 Stack

| Camada        | Tecnologia                                   |
|---------------|----------------------------------------------|
| Interface     | Next.js 14 (App Router, export estático), React 18, TypeScript |
| Estilo        | styled-components                            |
| Estado        | Redux Toolkit                                |
| Formulários   | React Hook Form + Zod                        |
| HTTP          | Axios                                        |
| Desktop       | Tauri 1 (Rust)                               |

## ⚙️ Pré-requisitos

- [Node.js](https://nodejs.org/) 18+ e [Yarn](https://yarnpkg.com/)
- [Rust](https://www.rust-lang.org/tools/install) (necessário para o Tauri)
- Dependências do Tauri para o seu sistema: [guia oficial](https://v1.tauri.app/v1/guides/getting-started/prerequisites)
- **API do backend** rodando (por padrão em `http://localhost:8080`) — este repositório contém apenas o front-end do PDV

## 🚀 Como rodar

```bash
# 1. Clone o repositório
git clone https://github.com/marcusguarani/chapa-pdv.git
cd chapa-pdv

# 2. Instale as dependências
yarn install

# 3. Configure as variáveis de ambiente
cp .env.example .env.local
# edite NEXT_PUBLIC_API_URL com o endereço da sua API

# 4. Rode em modo desenvolvimento (abre a janela do app)
yarn tauri dev
```

Para rodar só no navegador, sem o Tauri: `yarn dev` e acesse `http://localhost:3000`.

## 📦 Build de produção

```bash
yarn tauri build
```

O instalador é gerado em `src-tauri/target/release/bundle/` (`.msi`/`.exe` no Windows, `.dmg` no macOS, `.deb`/`.AppImage` no Linux).

## 🔧 Variáveis de ambiente

| Variável                       | Descrição                               | Padrão                  |
|--------------------------------|-----------------------------------------|-------------------------|
| `NEXT_PUBLIC_API_URL`          | URL base da API do backend              | `http://localhost:8080` |
| `NEXT_PUBLIC_USER_STORAGE_KEY` | Prefixo das chaves no `localStorage`    | `chapa_pdv_`            |

## 📁 Estrutura

```
src/
└── app/
    ├── (pages)/        # Home, BoxFront (balcão) e Delivery
    ├── components/     # Cards, SideBar, RadioBox, Loading, TauriHeader...
    ├── interface/      # Tipos e DTOs
    ├── services/       # Axios, autenticação, pedidos, produtos
    ├── store/          # Redux
    └── global/theme.ts # Tema de cores
src-tauri/              # Configuração e código Rust do app desktop
```

## 🙏 Créditos

Baseado no projeto [PDV-Hamburgueria](https://github.com/Tiago-Silva/PDV-Hamburgueria), de [Tiago Silva](https://github.com/Tiago-Silva), distribuído sob licença MIT.

## 📄 Licença

MIT — veja o arquivo [LICENSE](./LICENSE).

---

Feito por [Marcus Guarani](https://www.linkedin.com/in/marcusguarani) · [marcusguarani.com.br](https://marcusguarani.com.br)
