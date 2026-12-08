import { NextResponse } from 'next/server';
import { and, count, desc, eq, gte, inArray, lt, ne, sql, sum } from 'drizzle-orm';
import { db, schema } from '@/db';
import { exigirSessao, rota } from '@/lib/api';
import { STATUS_ATIVOS } from '@/lib/constantes';
import { inicioDoDiaSP } from '@/lib/formato';
import type { DashboardDTO } from '@/lib/tipos';

const { pedidos, itensPedido } = schema;
const TZ = 'America/Sao_Paulo';

const num = (v: unknown) => Number(v ?? 0);
const variacao = (atual: number, anterior: number) => (anterior > 0 ? (atual - anterior) / anterior : null);

export const GET = rota(async (req) => {
  await exigirSessao();
  const periodo = new URL(req.url).searchParams.get('periodo') ?? '7d';
  const dias = periodo === 'hoje' ? 1 : periodo === '30d' ? 30 : 7;

  const inicio = inicioDoDiaSP(dias - 1);
  const inicioAnterior = inicioDoDiaSP(2 * dias - 1);
  const fim = new Date();
  // Mesmo intervalo de tempo no período anterior (ex.: hoje até agora x ontem até a mesma hora)
  const fimAnterior = new Date(fim.getTime() - dias * 86_400_000);

  const validos = (de: Date, ate: Date) =>
    and(gte(pedidos.createdAt, de), lt(pedidos.createdAt, ate), ne(pedidos.status, 'CANCELADO'));

  const [atual] = await db
    .select({ faturamento: sum(pedidos.total), pedidos: count() })
    .from(pedidos)
    .where(validos(inicio, fim));

  const [anterior] = await db
    .select({ faturamento: sum(pedidos.total), pedidos: count() })
    .from(pedidos)
    .where(validos(inicioAnterior, fimAnterior));

  const [{ cancelados }] = await db
    .select({ cancelados: count() })
    .from(pedidos)
    .where(and(gte(pedidos.createdAt, inicio), eq(pedidos.status, 'CANCELADO')));

  const [{ emAndamento }] = await db
    .select({ emAndamento: count() })
    .from(pedidos)
    .where(inArray(pedidos.status, STATUS_ATIVOS));

  const diaSP = sql<string>`to_char(${pedidos.createdAt} AT TIME ZONE ${sql.raw(`'${TZ}'`)}, 'YYYY-MM-DD')`;
  const porDiaBruto = await db
    .select({ dia: diaSP, faturamento: sum(pedidos.total), pedidos: count() })
    .from(pedidos)
    .where(validos(inicio, fim))
    .groupBy(diaSP)
    .orderBy(diaSP);

  // Preenche dias sem venda com zero para o gráfico não "pular" datas
  const mapaDias = new Map(porDiaBruto.map((d) => [d.dia, d]));
  const porDia = Array.from({ length: dias }, (_, i) => {
    const d = new Date(inicioDoDiaSP(dias - 1 - i).getTime() - 3 * 3_600_000).toISOString().slice(0, 10);
    const linha = mapaDias.get(d);
    return { dia: d, faturamento: num(linha?.faturamento), pedidos: num(linha?.pedidos) };
  });

  const horaSP = sql<number>`extract(hour from ${pedidos.createdAt} AT TIME ZONE ${sql.raw(`'${TZ}'`)})::int`;
  const porHoraBruto = await db
    .select({ hora: horaSP, pedidos: count() })
    .from(pedidos)
    .where(validos(inicio, fim))
    .groupBy(horaSP);
  const mapaHoras = new Map(porHoraBruto.map((h) => [num(h.hora), num(h.pedidos)]));
  const porHora = Array.from({ length: 14 }, (_, i) => ({ hora: i + 10, pedidos: mapaHoras.get(i + 10) ?? 0 }));

  const porPagamento = await db
    .select({ pagamento: pedidos.pagamento, total: sum(pedidos.total), pedidos: count() })
    .from(pedidos)
    .where(validos(inicio, fim))
    .groupBy(pedidos.pagamento)
    .orderBy(desc(sum(pedidos.total)));

  const porTipo = await db
    .select({ tipo: pedidos.tipo, total: sum(pedidos.total), pedidos: count() })
    .from(pedidos)
    .where(validos(inicio, fim))
    .groupBy(pedidos.tipo)
    .orderBy(desc(sum(pedidos.total)));

  const topProdutos = await db
    .select({ nome: itensPedido.nome, quantidade: sum(itensPedido.quantidade), total: sum(itensPedido.total) })
    .from(itensPedido)
    .innerJoin(pedidos, eq(pedidos.id, itensPedido.pedidoId))
    .where(validos(inicio, fim))
    .groupBy(itensPedido.nome)
    .orderBy(desc(sum(itensPedido.quantidade)))
    .limit(5);

  const faturamento = num(atual.faturamento);
  const totalPedidos = num(atual.pedidos);

  const resposta: DashboardDTO = {
    periodo: { inicio: inicio.toISOString(), fim: fim.toISOString(), dias },
    faturamento,
    pedidos: totalPedidos,
    ticketMedio: totalPedidos ? faturamento / totalPedidos : 0,
    cancelados: num(cancelados),
    comparativo: {
      faturamento: variacao(faturamento, num(anterior.faturamento)),
      pedidos: variacao(totalPedidos, num(anterior.pedidos)),
    },
    porDia,
    porHora,
    porPagamento: porPagamento.map((p) => ({ pagamento: p.pagamento, total: num(p.total), pedidos: num(p.pedidos) })),
    porTipo: porTipo.map((p) => ({ tipo: p.tipo, total: num(p.total), pedidos: num(p.pedidos) })),
    topProdutos: topProdutos.map((p) => ({ nome: p.nome, quantidade: num(p.quantidade), total: num(p.total) })),
    emAndamento: num(emAndamento),
  };

  return NextResponse.json(resposta);
});

export const dynamic = 'force-dynamic';
