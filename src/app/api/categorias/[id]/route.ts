import { NextResponse } from 'next/server';
import { and, count, eq, ne } from 'drizzle-orm';
import { db, schema } from '@/db';
import { ErroApi, exigirSessao, idDaRota, rota } from '@/lib/api';
import { categoriaSchema } from '@/lib/validacao';

const { categorias, produtos } = schema;
type Ctx = { params: { id: string } };

export const PATCH = rota<Ctx>(async (req, { params }) => {
  await exigirSessao('ADMIN', 'DEMO');
  const id = idDaRota(params);
  const dados = categoriaSchema.partial().parse(await req.json());
  if (dados.nome) {
    const [dup] = await db
      .select()
      .from(categorias)
      .where(and(eq(categorias.nome, dados.nome), ne(categorias.id, id)));
    if (dup) throw new ErroApi(409, 'Já existe uma categoria com esse nome');
  }
  const [atualizada] = await db.update(categorias).set(dados).where(eq(categorias.id, id)).returning();
  if (!atualizada) throw new ErroApi(404, 'Categoria não encontrada');
  return NextResponse.json(atualizada);
});

export const DELETE = rota<Ctx>(async (_req, { params }) => {
  await exigirSessao('ADMIN');
  const id = idDaRota(params);
  const [{ total }] = await db.select({ total: count() }).from(produtos).where(eq(produtos.categoriaId, id));
  if (total > 0) throw new ErroApi(409, 'Mova ou exclua os produtos desta categoria antes de removê-la');
  await db.delete(categorias).where(eq(categorias.id, id));
  return new NextResponse(null, { status: 204 });
});

export const dynamic = 'force-dynamic';
