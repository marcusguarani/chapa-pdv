import bcrypt from 'bcryptjs';
import { sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from './schema';

type DB = NodePgDatabase<typeof schema>;

const { usuarios, categorias, produtos, clientes, pedidos, itensPedido } = schema;

// Brasil não tem horário de verão desde 2019: São Paulo = UTC-3 o ano todo.
const OFFSET_SP_MS = 3 * 60 * 60 * 1000;

const CARDAPIO: { categoria: string; icone: string; itens: [string, string, number, boolean?][] }[] = [
  {
    categoria: 'Lanches',
    icone: '🍔',
    itens: [
      ['Smash Clássico', 'Pão brioche, 2 smash de 80g, cheddar, picles e molho da casa', 29.9, true],
      ['Chapa Bacon', 'Blend 160g, bacon crocante, cheddar inglês e cebola caramelizada', 36.9, true],
      ['Salada Burger', 'Blend 160g, queijo prato, alface, tomate e maionese verde', 32.9],
      ['Duplo Cheddar', '2 blends de 120g, muito cheddar cremoso e cebola crispy', 42.9],
      ['Frango Crispy', 'Sobrecoxa empanada, coleslaw e molho de mostarda e mel', 31.9],
      ['Veggie da Chapa', 'Burger de grão-de-bico, rúcula, tomate seco e queijo', 30.9],
    ],
  },
  {
    categoria: 'Combos',
    icone: '🍟',
    itens: [
      ['Combo Smash', 'Smash Clássico + batata média + refri lata', 44.9, true],
      ['Combo Bacon', 'Chapa Bacon + batata média + refri lata', 51.9],
      ['Combo Kids', 'Mini smash + batata pequena + suco', 32.9],
    ],
  },
  {
    categoria: 'Porções',
    icone: '🥔',
    itens: [
      ['Batata Frita', 'Porção média com sal e alecrim', 18.9],
      ['Batata Cheddar e Bacon', 'Batata média coberta com cheddar e bacon', 27.9],
      ['Onion Rings', '10 anéis de cebola empanados', 22.9],
      ['Nuggets', '10 unidades com molho barbecue', 21.9],
    ],
  },
  {
    categoria: 'Bebidas',
    icone: '🥤',
    itens: [
      ['Refrigerante Lata', '350ml — consulte os sabores', 6.9],
      ['Suco Natural', '500ml — laranja, limão ou maracujá', 10.9],
      ['Água Mineral', '500ml com ou sem gás', 4.5],
      ['Cerveja Long Neck', '355ml', 11.9],
    ],
  },
  {
    categoria: 'Sobremesas',
    icone: '🍦',
    itens: [
      ['Milk Shake Ovomaltine', '400ml', 19.9, true],
      ['Milk Shake Morango', '400ml', 18.9],
      ['Brownie com Sorvete', 'Brownie quente com bola de creme', 16.9],
    ],
  },
];

const CLIENTES = [
  ['Ana Paula Souza', '(12) 99812-4410', 'Rua das Acácias, 120', 'Jardim Esplanada', 'Portão azul'],
  ['Bruno Carvalho', '(12) 99654-2231', 'Av. Andrômeda, 880, ap 32', 'Jardim Satélite', 'Bloco B'],
  ['Carla Mendes', '(12) 98123-7765', 'Rua Paraibuna, 45', 'Centro', 'Ao lado da padaria'],
  ['Diego Ramos', '(12) 99701-3349', 'Rua Icatu, 300', 'Vila Ema', null],
  ['Fernanda Lima', '(12) 98877-1102', 'Rua Ipiranga, 1010', 'Jardim Apolo', 'Casa dos fundos'],
  ['Gustavo Pereira', '(12) 99234-5588', 'Av. São João, 2200, ap 151', 'Jardim das Colinas', 'Portaria 24h'],
  ['Helena Rocha', '(12) 98456-9012', 'Rua Euclides Miragaia, 77', 'Centro', null],
  ['Igor Nascimento', '(12) 99110-6623', 'Rua Serimbura, 512', 'Bosque dos Eucaliptos', 'Muro amarelo'],
] as const;

const NOMES_BALCAO = ['Marcos', 'Juliana', 'Pedro', 'Rafaela', 'Lucas', 'Beatriz', 'Thiago', 'Camila', 'Rodrigo', 'Larissa'];

// Gerador pseudoaleatório com semente — os dados de demo ficam parecidos a cada reset.
function criarRandom(semente: number) {
  let s = semente;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export async function seedBase(db: DB) {
  const existentes = await db.select({ id: usuarios.id }).from(usuarios).limit(1);
  if (existentes.length > 0) return false;

  const senhaAdmin = process.env.ADMIN_PASSWORD || 'admin123';
  await db.insert(usuarios).values([
    { nome: 'Administrador', login: 'admin', senhaHash: await bcrypt.hash(senhaAdmin, 10), role: 'ADMIN' },
    { nome: 'Visitante Demo', login: 'demo', senhaHash: await bcrypt.hash('demo1234', 10), role: 'DEMO' },
  ]);
  await seedCatalogo(db);
  return true;
}

/** Cardápio e clientes de exemplo. */
async function seedCatalogo(db: DB) {
  for (const [ordem, grupo] of CARDAPIO.entries()) {
    const [cat] = await db
      .insert(categorias)
      .values({ nome: grupo.categoria, icone: grupo.icone, ordem })
      .returning();
    await db.insert(produtos).values(
      grupo.itens.map(([nome, descricao, preco, destaque]) => ({
        nome,
        descricao,
        preco,
        destaque: !!destaque,
        categoriaId: cat.id,
      })),
    );
  }

  await db.insert(clientes).values(
    CLIENTES.map(([nome, telefone, endereco, bairro, referencia]) => ({
      nome,
      telefone,
      endereco,
      bairro,
      referencia,
    })),
  );
}

/**
 * Restaura a demonstração: apaga pedidos, cardápio e clientes (mantém usuários),
 * recria o cardápio original e gera um novo histórico de pedidos.
 */
export async function restaurarDemo(db: DB) {
  await seedBase(db);
  await db.execute(
    sql`TRUNCATE TABLE ${itensPedido}, ${pedidos}, ${produtos}, ${categorias}, ${clientes} RESTART IDENTITY CASCADE`,
  );
  await seedCatalogo(db);
  return gerarPedidosDemo(db);
}

/** Apaga todos os pedidos e gera um histórico de 30 dias terminando "agora". */
export async function gerarPedidosDemo(db: DB, dias = 30) {
  await db.execute(sql`TRUNCATE TABLE ${itensPedido}, ${pedidos} RESTART IDENTITY CASCADE`);

  const listaProdutos = await db.select().from(produtos);
  const listaClientes = await db.select().from(clientes);
  const [operador] = await db.select().from(usuarios).limit(1);
  if (!operador || listaProdutos.length === 0) return 0;

  // Produtos em destaque saem mais, bebidas acompanham muitos pedidos
  const sorteaveis = listaProdutos.flatMap((p) => Array(p.destaque ? 4 : 1).fill(p) as typeof listaProdutos);

  const rand = criarRandom(42);
  const escolher = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
  const agora = Date.now();
  const agoraSP = new Date(agora - OFFSET_SP_MS);
  const hojeSP = Date.UTC(agoraSP.getUTCFullYear(), agoraSP.getUTCMonth(), agoraSP.getUTCDate());

  type NovoPedido = typeof pedidos.$inferInsert & { itens: (typeof itensPedido.$inferInsert)[] };
  const gerados: NovoPedido[] = [];

  for (let d = dias - 1; d >= 0; d--) {
    const inicioDiaSP = hojeSP - d * 86_400_000;
    const diaSemana = new Date(inicioDiaSP).getUTCDay();
    const fimDeSemana = diaSemana === 0 || diaSemana === 5 || diaSemana === 6;
    const qtd = Math.round((fimDeSemana ? 32 : 18) + rand() * 12);

    for (let i = 0; i < qtd; i++) {
      // Concentra movimento no almoço (11h–14h) e no jantar (18h–23h)
      const almoco = rand() < 0.3;
      const hora = almoco ? 11 + rand() * 3 : 18 + rand() * 5;
      const criadoEm = inicioDiaSP + hora * 3_600_000 + OFFSET_SP_MS;
      if (criadoEm > agora) continue;

      const tipoSorteio = rand();
      const tipo = tipoSorteio < 0.45 ? 'DELIVERY' : tipoSorteio < 0.75 ? 'BALCAO' : 'MESA';
      const cliente = tipo === 'DELIVERY' ? escolher(listaClientes) : null;

      const nItens = 1 + Math.floor(rand() * 4);
      const itens: NovoPedido['itens'] = [];
      for (let k = 0; k < nItens; k++) {
        const p = escolher(sorteaveis);
        const existente = itens.find((it) => it.produtoId === p.id);
        if (existente) {
          existente.quantidade! += 1;
          existente.total = Number((existente.quantidade! * p.preco).toFixed(2));
          continue;
        }
        const q = rand() < 0.2 ? 2 : 1;
        itens.push({
          pedidoId: 0,
          produtoId: p.id,
          nome: p.nome,
          precoUnit: p.preco,
          quantidade: q,
          total: Number((q * p.preco).toFixed(2)),
        });
      }

      const subtotal = Number(itens.reduce((s, it) => s + (it.total as number), 0).toFixed(2));
      const taxaEntrega = tipo === 'DELIVERY' ? 6 : 0;
      const pagSorteio = rand();
      const pagamento = pagSorteio < 0.45 ? 'PIX' : pagSorteio < 0.7 ? 'CREDITO' : pagSorteio < 0.88 ? 'DEBITO' : 'DINHEIRO';
      const total = subtotal + taxaEntrega;

      // Pedidos de hoje das últimas 2h ainda estão "em andamento"
      const minutosAtras = (agora - criadoEm) / 60_000;
      let status: (typeof pedidos.$inferInsert)['status'] = rand() < 0.04 ? 'CANCELADO' : 'FINALIZADO';
      if (status !== 'CANCELADO' && minutosAtras < 120) {
        if (minutosAtras < 15) status = 'RECEBIDO';
        else if (minutosAtras < 35) status = 'PREPARANDO';
        else if (minutosAtras < 60) status = tipo === 'DELIVERY' ? 'EM_ENTREGA' : 'PRONTO';
      }

      gerados.push({
        tipo,
        status,
        pagamento,
        mesa: tipo === 'MESA' ? 1 + Math.floor(rand() * 12) : null,
        nomeCliente: cliente ? cliente.nome : escolher(NOMES_BALCAO),
        clienteId: cliente?.id ?? null,
        subtotal,
        taxaEntrega,
        desconto: 0,
        total,
        trocoPara: pagamento === 'DINHEIRO' ? Math.ceil(total / 50) * 50 : null,
        operadorId: operador.id,
        createdAt: new Date(criadoEm),
        updatedAt: new Date(criadoEm),
        itens,
      });
    }
  }

  gerados.sort((a, b) => (a.createdAt as Date).getTime() - (b.createdAt as Date).getTime());

  // Insere em lotes para não estourar o limite de parâmetros do Postgres
  const LOTE = 200;
  for (let i = 0; i < gerados.length; i += LOTE) {
    const lote = gerados.slice(i, i + LOTE);
    const inseridos = await db
      .insert(pedidos)
      .values(lote.map(({ itens: _itens, ...p }) => p))
      .returning({ id: pedidos.id });
    const itens = lote.flatMap((p, idx) => p.itens.map((it) => ({ ...it, pedidoId: inseridos[idx].id })));
    await db.insert(itensPedido).values(itens);
  }

  return gerados.length;
}
