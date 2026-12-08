import { NextResponse } from 'next/server';
import { exigirSessao, rota } from '@/lib/api';

export const GET = rota(async () => NextResponse.json(await exigirSessao()));

export const dynamic = 'force-dynamic';
