import { SignJWT, jwtVerify } from 'jose';

// Este arquivo roda tanto no middleware (Edge) quanto nas rotas (Node):
// por isso usa só `jose`, sem dependências de Node.

export const COOKIE_SESSAO = 'chapa_sessao';
const DURACAO_HORAS = 12;

export type Sessao = {
  id: number;
  nome: string;
  login: string;
  role: 'ADMIN' | 'OPERADOR' | 'DEMO';
};

function segredo() {
  const s = process.env.JWT_SECRET;
  if (!s && process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET não configurado');
  }
  return new TextEncoder().encode(s || 'chapa-pdv-dev-secret-nao-use-em-producao');
}

export async function assinarSessao(sessao: Sessao) {
  return new SignJWT({ ...sessao })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${DURACAO_HORAS}h`)
    .sign(segredo());
}

export async function verificarSessao(token?: string): Promise<Sessao | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, segredo());
    return {
      id: Number(payload.id),
      nome: String(payload.nome),
      login: String(payload.login),
      role: payload.role as Sessao['role'],
    };
  } catch {
    return null;
  }
}

export const opcoesCookie = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: DURACAO_HORAS * 60 * 60,
};
