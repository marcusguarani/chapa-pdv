'use client';

import styled from 'styled-components';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { brl } from '@/lib/formato';

// Paleta categórica validada (ordem fixa por entidade, nunca reciclada)
export const SERIES = ['#257de0', '#f47230', '#00b894', '#f2a600'];

const COR_BARRA = '#FF7A1A';
const TEXTO_SUAVE = '#6B7280';
const GRADE = '#EEF0F3';

const Dica = styled.div`
  background: #1c1f24;
  color: #fff;
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 12.5px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
  strong { display: block; font-size: 14px; }
  span { color: #c4c9d1; }
`;

type DicaProps = {
  active?: boolean;
  payload?: { payload: Record<string, number | string> }[];
  formatar: (p: Record<string, number | string>) => { titulo: string; linhas: string[] };
};

function DicaGrafico({ active, payload, formatar }: DicaProps) {
  if (!active || !payload?.length) return null;
  const { titulo, linhas } = formatar(payload[0].payload);
  return (
    <Dica>
      <span>{titulo}</span>
      {linhas.map((l, i) => (i === 0 ? <strong key={i}>{l}</strong> : <div key={i}>{l}</div>))}
    </Dica>
  );
}

const rotuloDia = (iso: string, dias: number) => {
  const [, m, d] = iso.split('-');
  if (dias <= 7) {
    const sem = new Date(`${iso}T12:00:00Z`).toLocaleDateString('pt-BR', { weekday: 'short', timeZone: 'UTC' });
    return `${sem.replace('.', '')} ${d}`;
  }
  return `${d}/${m}`;
};

const compacto = (v: number) =>
  v >= 1000 ? `R$ ${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : `R$ ${v.toFixed(0)}`;

export function GraficoFaturamento({ dados, dias }: { dados: { dia: string; faturamento: number; pedidos: number }[]; dias: number }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={dados} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={GRADE} />
        <XAxis
          dataKey="dia"
          tickFormatter={(v) => rotuloDia(v, dias)}
          tick={{ fill: TEXTO_SUAVE, fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          interval={dias > 14 ? 3 : 0}
        />
        <YAxis tickFormatter={compacto} tick={{ fill: TEXTO_SUAVE, fontSize: 12 }} axisLine={false} tickLine={false} width={72} />
        <Tooltip
          cursor={{ fill: 'rgba(28, 31, 36, 0.05)' }}
          content={
            <DicaGrafico
              formatar={(p) => ({
                titulo: new Date(`${p.dia}T12:00:00Z`).toLocaleDateString('pt-BR', {
                  weekday: 'long',
                  day: '2-digit',
                  month: 'long',
                  timeZone: 'UTC',
                }),
                linhas: [brl(Number(p.faturamento)), `${p.pedidos} pedidos`],
              })}
            />
          }
        />
        <Bar dataKey="faturamento" fill={COR_BARRA} radius={[4, 4, 0, 0]} maxBarSize={24} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function GraficoHorarios({ dados }: { dados: { hora: number; pedidos: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={dados} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={GRADE} />
        <XAxis
          dataKey="hora"
          tickFormatter={(h) => `${h}h`}
          tick={{ fill: TEXTO_SUAVE, fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          interval={1}
        />
        <YAxis allowDecimals={false} tick={{ fill: TEXTO_SUAVE, fontSize: 12 }} axisLine={false} tickLine={false} width={32} />
        <Tooltip
          cursor={{ fill: 'rgba(28, 31, 36, 0.05)' }}
          content={
            <DicaGrafico
              formatar={(p) => ({
                titulo: `${p.hora}h às ${Number(p.hora) + 1}h`,
                linhas: [`${p.pedidos} pedidos`],
              })}
            />
          }
        />
        <Bar dataKey="pedidos" fill="#1C1F24" radius={[4, 4, 0, 0]} maxBarSize={24} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/* ---------- Barra segmentada (partes de um todo) ---------- */

const Segmentada = styled.div`
  .barra { display: flex; gap: 2px; height: 28px; margin-bottom: 14px; }
  .parte {
    border-radius: 4px;
    color: #1c1f24;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 4px;
    overflow: hidden;
    white-space: nowrap;
  }
  ul { display: flex; flex-direction: column; gap: 8px; }
  li { display: grid; grid-template-columns: 12px 1fr auto auto; gap: 10px; align-items: center; font-size: 13px; }
  .ponto { width: 10px; height: 10px; border-radius: 3px; }
  .valor { font-weight: 650; text-align: right; }
  .pct { color: ${({ theme }) => theme.cores.textoSuave}; width: 44px; text-align: right; }
`;

export function BarraSegmentada({
  partes,
}: {
  partes: { chave: string; rotulo: string; valor: number; detalhe?: string; cor: string }[];
}) {
  const total = partes.reduce((s, p) => s + p.valor, 0) || 1;
  return (
    <Segmentada>
      <div className="barra" role="img" aria-label={partes.map((p) => `${p.rotulo}: ${brl(p.valor)}`).join(', ')}>
        {partes.map((p) => {
          const pct = p.valor / total;
          return (
            <div
              key={p.chave}
              className="parte"
              style={{ flex: pct, background: p.cor }}
              title={`${p.rotulo}: ${brl(p.valor)} (${Math.round(pct * 100)}%)`}
            >
              {pct >= 0.12 ? `${Math.round(pct * 100)}%` : ''}
            </div>
          );
        })}
      </div>
      <ul>
        {partes.map((p) => (
          <li key={p.chave}>
            <span className="ponto" style={{ background: p.cor }} />
            <span>
              {p.rotulo}
              {p.detalhe && <span style={{ color: TEXTO_SUAVE }}> · {p.detalhe}</span>}
            </span>
            <span className="valor">{brl(p.valor)}</span>
            <span className="pct">{Math.round((p.valor / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </Segmentada>
  );
}
