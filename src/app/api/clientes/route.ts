import { NextResponse } from 'next/server';
import { asc, ilike, or } from 'drizzle-orm';
import { db, schema } from '@/db';
import { exigirSessao, rota } from '@/lib/api';

const { clientes } = schema;

// Busca por nome ou telefone — usado no autocompletar do delivery
export const GET = rota(async (req) => {
  await exigirSessao();
  const busca = new URL(req.url).searchParams.get('busca')?.trim() ?? '';
  const digitos = busca.replace(/\D/g, '');

  const lista = await db
    .select()
    .from(clientes)
    .where(
      busca
        ? or(
            ilike(clientes.nome, `%${busca}%`),
            digitos.length >= 3 ? ilike(clientes.telefone, `%${digitos.slice(-4)}%`) : undefined,
          )
        : undefined,
    )
    .orderBy(asc(clientes.nome))
    .limit(8);

  return NextResponse.json(lista);
});

export const dynamic = 'force-dynamic';
