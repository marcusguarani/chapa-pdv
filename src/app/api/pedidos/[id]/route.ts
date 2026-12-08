import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db, schema } from '@/db';
import { ErroApi, exigirSessao, idDaRota, rota } from '@/lib/api';
import { statusSchema } from '@/lib/validacao';

const { pedidos } = schema;
type Ctx = { params: { id: string } };

export const GET = rota<Ctx>(async (_req, { params }) => {
  await exigirSessao();
  const pedido = await db.query.pedidos.findFirst({
    where: eq(pedidos.id, idDaRota(params)),
    with: { itens: true, cliente: true, operador: { columns: { nome: true } } },
  });
  if (!pedido) throw new ErroApi(404, 'Pedido não encontrado');
  return NextResponse.json(pedido);
});

export const PATCH = rota<Ctx>(async (req, { params }) => {
  await exigirSessao();
  const id = idDaRota(params);
  const { status } = statusSchema.parse(await req.json());

  const [atual] = await db.select().from(pedidos).where(eq(pedidos.id, id));
  if (!atual) throw new ErroApi(404, 'Pedido não encontrado');
  if (atual.status === 'FINALIZADO' || atual.status === 'CANCELADO') {
    throw new ErroApi(409, 'Pedido já encerrado não pode mudar de status');
  }
  if (status === 'EM_ENTREGA' && atual.tipo !== 'DELIVERY') {
    throw new ErroApi(400, 'Só pedidos de delivery podem sair para entrega');
  }

  const [atualizado] = await db
    .update(pedidos)
    .set({ status, updatedAt: new Date() })
    .where(eq(pedidos.id, id))
    .returning();
  return NextResponse.json(atualizado);
});

export const dynamic = 'force-dynamic';
