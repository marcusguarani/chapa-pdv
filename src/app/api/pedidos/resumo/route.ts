import { NextResponse } from 'next/server';
import { count, gte, inArray, or } from 'drizzle-orm';
import { db, schema } from '@/db';
import { exigirSessao, rota } from '@/lib/api';
import { STATUS_ATIVOS } from '@/lib/constantes';
import { inicioDoDiaSP } from '@/lib/formato';

const { pedidos } = schema;

// Contagem por status: pedidos em andamento + tudo que foi criado hoje
export const GET = rota(async () => {
  await exigirSessao();
  const linhas = await db
    .select({ status: pedidos.status, total: count() })
    .from(pedidos)
    .where(or(inArray(pedidos.status, STATUS_ATIVOS), gte(pedidos.createdAt, inicioDoDiaSP())))
    .groupBy(pedidos.status);
  return NextResponse.json(Object.fromEntries(linhas.map((l) => [l.status, l.total])));
});

export const dynamic = 'force-dynamic';
