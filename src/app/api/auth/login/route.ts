import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db, schema } from '@/db';
import { ErroApi, rota } from '@/lib/api';
import { COOKIE_SESSAO, assinarSessao, opcoesCookie } from '@/lib/session';

const corpo = z.object({
  login: z.string().trim().min(1, 'informe o login'),
  senha: z.string().min(1, 'informe a senha'),
});

export const POST = rota(async (req) => {
  const { login, senha } = corpo.parse(await req.json());

  const [usuario] = await db.select().from(schema.usuarios).where(eq(schema.usuarios.login, login.toLowerCase()));
  if (!usuario || !usuario.ativo || !(await bcrypt.compare(senha, usuario.senhaHash))) {
    throw new ErroApi(401, 'Login ou senha inválidos');
  }

  const sessao = { id: usuario.id, nome: usuario.nome, login: usuario.login, role: usuario.role };
  const resp = NextResponse.json(sessao);
  resp.cookies.set(COOKIE_SESSAO, await assinarSessao(sessao), opcoesCookie);
  return resp;
});

export const dynamic = 'force-dynamic';
