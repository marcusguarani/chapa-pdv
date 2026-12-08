import { NextResponse } from 'next/server';
import { and, asc, eq, ilike, or, SQL } from 'drizzle-orm';
import { db, schema } from '@/db';
import { produtoSchema } from '@/lib/validacao';
import { exigirSessao, rota } from '@/lib/api';

const { produtos, categorias } = schema;

export const GET = rota(async (req) => {
  await exigirSessao();
  const url = new URL(req.url);
  const filtros: SQL[] = [];

  const categoriaId = Number(url.searchParams.get('categoriaId'));
  if (categoriaId) filtros.push(eq(produtos.categoriaId, categoriaId));

  const busca = url.searchParams.get('busca')?.trim();
  if (busca) filtros.push(or(ilike(produtos.nome, `%${busca}%`), ilike(produtos.descricao, `%${busca}%`))!);

  if (url.searchParams.get('ativos') === '1') {
    filtros.push(eq(produtos.ativo, true), eq(categorias.ativo, true));
  }

  const lista = await db
    .select({
      produto: produtos,
      categoria: { id: categorias.id, nome: categorias.nome, icone: categorias.icone },
    })
    .from(produtos)
    .innerJoin(categorias, eq(categorias.id, produtos.categoriaId))
    .where(filtros.length ? and(...filtros) : undefined)
    .orderBy(asc(categorias.ordem), asc(produtos.nome));

  return NextResponse.json(lista.map(({ produto, categoria }) => ({ ...produto, categoria })));
});

export const POST = rota(async (req) => {
  await exigirSessao('ADMIN', 'DEMO');
  const dados = produtoSchema.parse(await req.json());
  const [novo] = await db.insert(produtos).values(dados).returning();
  return NextResponse.json(novo, { status: 201 });
});

export const dynamic = 'force-dynamic';
