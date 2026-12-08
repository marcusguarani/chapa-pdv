import { NextResponse } from 'next/server';
import { and, desc, eq, gte, ilike, inArray, or, SQL } from 'drizzle-orm';
import { db, schema } from '@/db';
import { ErroApi, exigirSessao, rota } from '@/lib/api';
import { STATUS_ATIVOS } from '@/lib/constantes';
import { inicioDoDiaSP } from '@/lib/formato';
import { novoPedidoSchema } from '@/lib/validacao';
import type { StatusPedido } from '@/db/schema';

const { pedidos, itensPedido, produtos, clientes } = schema;

const arred = (n: number) => Math.round(n * 100) / 100;

export const GET = rota(async (req) => {
  await exigirSessao();
  const url = new URL(req.url);
  const filtros: SQL[] = [];

  const status = url.searchParams.get('status') ?? 'ATIVOS';
  if (status === 'ATIVOS') filtros.push(inArray(pedidos.status, STATUS_ATIVOS));
  else if (status !== 'TODOS') filtros.push(eq(pedidos.status, status as StatusPedido));

  const periodo = url.searchParams.get('periodo') ?? 'hoje';
  const dias = periodo === '7d' ? 6 : periodo === '30d' ? 29 : 0;
  // Pedidos em andamento aparecem sempre, mesmo que sejam de ontem
  if (status !== 'ATIVOS') filtros.push(gte(pedidos.createdAt, inicioDoDiaSP(dias)));

  const busca = url.searchParams.get('busca')?.trim();
  if (busca) {
    const num = Number(busca.replace('#', ''));
    filtros.push(
      or(ilike(pedidos.nomeCliente, `%${busca}%`), Number.isInteger(num) && num > 0 ? eq(pedidos.id, num) : undefined)!,
    );
  }

  const lista = await db.query.pedidos.findMany({
    where: filtros.length ? and(...filtros) : undefined,
    with: { itens: true, cliente: true, operador: { columns: { nome: true } } },
    orderBy: status === 'ATIVOS' ? [pedidos.createdAt] : [desc(pedidos.createdAt)],
    limit: 200,
  });

  return NextResponse.json(lista);
});

export const POST = rota(async (req) => {
  const sessao = await exigirSessao();
  const dados = novoPedidoSchema.parse(await req.json());

  // Preços sempre vêm do banco — nunca confiamos no valor enviado pela tela
  const ids = Array.from(new Set(dados.itens.map((i) => i.produtoId)));
  const encontrados = await db.select().from(produtos).where(inArray(produtos.id, ids));
  const porId = new Map(encontrados.map((p) => [p.id, p]));

  const itens = dados.itens.map((i) => {
    const p = porId.get(i.produtoId);
    if (!p || !p.ativo) throw new ErroApi(400, `Produto indisponível (id ${i.produtoId})`);
    return {
      produtoId: p.id,
      nome: p.nome,
      precoUnit: p.preco,
      quantidade: i.quantidade,
      total: arred(p.preco * i.quantidade),
      observacao: i.observacao || null,
    };
  });

  const subtotal = arred(itens.reduce((s, i) => s + i.total, 0));
  const taxaEntrega = dados.tipo === 'DELIVERY' ? arred(dados.taxaEntrega) : 0;
  const desconto = Math.min(arred(dados.desconto), subtotal);
  const total = arred(subtotal + taxaEntrega - desconto);

  if (dados.pagamento === 'DINHEIRO' && dados.trocoPara && dados.trocoPara < total) {
    throw new ErroApi(400, 'O valor para troco é menor que o total do pedido');
  }

  const criado = await db.transaction(async (tx) => {
    let clienteId: number | null = null;
    let nomeCliente = dados.nomeCliente || null;

    if (dados.tipo === 'DELIVERY' && dados.cliente) {
      const c = dados.cliente;
      const [cliente] = await tx
        .insert(clientes)
        .values({ ...c, bairro: c.bairro || null, referencia: c.referencia || null })
        .onConflictDoUpdate({
          target: clientes.telefone,
          set: { nome: c.nome, endereco: c.endereco, bairro: c.bairro || null, referencia: c.referencia || null },
        })
        .returning();
      clienteId = cliente.id;
      nomeCliente = cliente.nome;
    }

    const [pedido] = await tx
      .insert(pedidos)
      .values({
        tipo: dados.tipo,
        pagamento: dados.pagamento,
        mesa: dados.tipo === 'MESA' ? dados.mesa : null,
        nomeCliente,
        observacao: dados.observacao || null,
        subtotal,
        taxaEntrega,
        desconto,
        total,
        trocoPara: dados.pagamento === 'DINHEIRO' ? dados.trocoPara || null : null,
        clienteId,
        operadorId: sessao.id,
      })
      .returning();

    await tx.insert(itensPedido).values(itens.map((i) => ({ ...i, pedidoId: pedido.id })));
    return pedido;
  });

  return NextResponse.json(criado, { status: 201 });
});

// Evita que o Next tente gerar esta rota estaticamente
export const dynamic = 'force-dynamic';

