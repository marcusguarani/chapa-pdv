import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { COOKIE_SESSAO, Sessao, verificarSessao } from './session';

export class ErroApi extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function sessaoAtual(): Promise<Sessao | null> {
  return verificarSessao(cookies().get(COOKIE_SESSAO)?.value);
}

/** Garante usuário logado (e, opcionalmente, com um dos papéis informados). */
export async function exigirSessao(...papeis: Sessao['role'][]) {
  const sessao = await sessaoAtual();
  if (!sessao) throw new ErroApi(401, 'Sessão expirada. Faça login novamente.');
  if (papeis.length && !papeis.includes(sessao.role)) {
    throw new ErroApi(403, 'Você não tem permissão para esta ação.');
  }
  return sessao;
}

/** Envolve um handler de rota tratando erros de validação e de negócio. */
export function rota<C>(handler: (req: Request, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      if (err instanceof ErroApi) {
        return NextResponse.json({ erro: err.message }, { status: err.status });
      }
      if (err instanceof ZodError) {
        const primeiro = err.issues[0];
        return NextResponse.json(
          { erro: primeiro ? `${primeiro.path.join('.') || 'dados'}: ${primeiro.message}` : 'Dados inválidos' },
          { status: 400 },
        );
      }
      console.error(err);
      return NextResponse.json({ erro: 'Erro interno no servidor' }, { status: 500 });
    }
  };
}

export function idDaRota(params: { id: string }) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) throw new ErroApi(400, 'ID inválido');
  return id;
}
