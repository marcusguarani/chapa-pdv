import { NextResponse } from 'next/server';
import { COOKIE_SESSAO } from '@/lib/session';

export async function POST() {
  const resp = NextResponse.json({ ok: true });
  resp.cookies.delete(COOKIE_SESSAO);
  return resp;
}

export const dynamic = 'force-dynamic';
