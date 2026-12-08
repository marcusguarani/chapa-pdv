import { NextResponse } from 'next/server';
import { asc, count, eq } from 'drizzle-orm';
import { db, schema } from '@/db';
import { categoriaSchema } from '@/lib/validacao';
import { ErroApi, exigirSessao, rota } from '@/lib/api';

const { categorias, produtos } = schema;

export const GET = rota(async () => {
  await exigirSessao();
  const lista = await db
    .select({
      id: categorias.id,
      nome: categorias.nome,
      icone: categorias.icone,
      ordem: categorias.ordem,
      ativo: categorias.ativo,
      totalProdutos: count(produtos.id),
    })
    .from(categorias)
    .leftJoin(produtos, eq(produtos.categoriaId, categorias.id))
    .groupBy(categorias.id)
    .orderBy(asc(categorias.ordem), asc(categorias.nome));
  return NextResponse.json(lista);
});

export const POST = rota(async (req) => {
  await exigirSessao('ADMIN', 'DEMO');
  const dados = categoriaSchema.parse(await req.json());
  const [existe] = await db.select().from(categorias).where(eq(categorias.nome, dados.nome));
  if (existe) throw new ErroApi(409, 'Já existe uma categoria com esse nome');
  const [nova] = await db.insert(categorias).values(dados).returning();
  return NextResponse.json(nova, { status: 201 });
});

export const dynamic = 'force-dynamic';
