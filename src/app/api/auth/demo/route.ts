import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db, schema } from '@/db';
import { ErroApi, rota } from '@/lib/api';
import { COOKIE_SESSAO, assinarSessao, opcoesCookie } from '@/lib/session';

// Entra direto com o usuário de demonstração (botão da tela de login)
export const POST = rota(async () => {
  if (process.env.DEMO_MODE !== 'true') throw new ErroApi(404, 'Modo demonstração desativado');
  const [usuario] = await db.select().from(schema.usuarios).where(eq(schema.usuarios.role, 'DEMO')).limit(1);
  if (!usuario || !usuario.ativo) throw new ErroApi(404, 'Modo demonstração indisponível');

  const sessao = { id: usuario.id, nome: usuario.nome, login: usuario.login, role: usuario.role };
  const resp = NextResponse.json(sessao);
  resp.cookies.set(COOKIE_SESSAO, await assinarSessao(sessao), opcoesCookie);
  return resp;
});

export const dynamic = 'force-dynamic';
