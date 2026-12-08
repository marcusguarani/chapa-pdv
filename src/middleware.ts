import { NextRequest, NextResponse } from 'next/server';
import { COOKIE_SESSAO, verificarSessao } from '@/lib/session';

const PUBLICAS = ['/login', '/api/auth/login', '/api/auth/demo', '/api/cron'];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const sessao = await verificarSessao(req.cookies.get(COOKIE_SESSAO)?.value);

  if (PUBLICAS.some((p) => pathname.startsWith(p))) {
    // Usuário já logado não precisa ver a tela de login
    if (pathname === '/login' && sessao) {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }
    return NextResponse.next();
  }

  if (!sessao) {
    if (pathname.startsWith('/api')) {
      return NextResponse.json({ erro: 'Sessão expirada. Faça login novamente.' }, { status: 401 });
    }
    const url = new URL('/login', req.url);
    if (pathname !== '/') url.searchParams.set('voltar', pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.png$).*)'],
};
