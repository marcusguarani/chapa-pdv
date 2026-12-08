import { NextResponse } from 'next/server';
import { count, eq } from 'drizzle-orm';
import { db, schema } from '@/db';
import { ErroApi, exigirSessao, idDaRota, rota } from '@/lib/api';
import { produtoSchema } from '@/lib/validacao';

const { produtos, itensPedido } = schema;
type Ctx = { params: { id: string } };

export const PATCH = rota<Ctx>(async (req, { params }) => {
  await exigirSessao('ADMIN', 'DEMO');
  const id = idDaRota(params);
  const dados = produtoSchema.partial().parse(await req.json());
  const [atualizado] = await db
    .update(produtos)
    .set({ ...dados, updatedAt: new Date() })
    .where(eq(produtos.id, id))
    .returning();
  if (!atualizado) throw new ErroApi(404, 'Produto não encontrado');
  return NextResponse.json(atualizado);
});

export const DELETE = rota<Ctx>(async (_req, { params }) => {
  await exigirSessao('ADMIN');
  const id = idDaRota(params);
  const [{ total }] = await db.select({ total: count() }).from(itensPedido).where(eq(itensPedido.produtoId, id));

  // Produto que já foi vendido não pode sumir do histórico: só é desativado.
  if (total > 0) {
    await db.update(produtos).set({ ativo: false, updatedAt: new Date() }).where(eq(produtos.id, id));
    return NextResponse.json({ desativado: true });
  }

  await db.delete(produtos).where(eq(produtos.id, id));
  return new NextResponse(null, { status: 204 });
});

export const dynamic = 'force-dynamic';
