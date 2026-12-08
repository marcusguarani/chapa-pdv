import { NextResponse } from 'next/server';
import { db } from '@/db';
import { restaurarDemo } from '@/db/seed-data';

// Chamado 1x por dia pelo Vercel Cron (vercel.json). Só age com DEMO_MODE=true:
// restaura cardápio e clientes originais e recria o histórico de pedidos, para
// a demonstração pública estar sempre "limpa" e com dados recentes.
// ⚠️ Nunca ative DEMO_MODE em uma instalação com dados reais.
export async function GET(req: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || req.headers.get('authorization') !== `Bearer ${segredo}`) {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }
  if (process.env.DEMO_MODE !== 'true') {
    return NextResponse.json({ ok: true, ignorado: 'DEMO_MODE desativado' });
  }

  const pedidos = await restaurarDemo(db);
  return NextResponse.json({ ok: true, pedidos });
}

export const dynamic = 'force-dynamic';
export const maxDuration = 60;
