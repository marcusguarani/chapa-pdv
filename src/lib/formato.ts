const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const brl = (valor: number | null | undefined) => moeda.format(Number(valor ?? 0));

const TZ = 'America/Sao_Paulo';

export const dataHora = (d: string | Date) =>
  new Date(d).toLocaleString('pt-BR', { timeZone: TZ, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

export const hora = (d: string | Date) =>
  new Date(d).toLocaleTimeString('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });

export const data = (d: string | Date) => new Date(d).toLocaleDateString('pt-BR', { timeZone: TZ });

/** "há 5 min", "há 1 h" */
export function tempoDecorrido(d: string | Date) {
  const min = Math.max(0, Math.round((Date.now() - new Date(d).getTime()) / 60_000));
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h} h`;
  return data(d);
}

export const numeroPedido = (id: number) => `#${String(id).padStart(4, '0')}`;

const OFFSET_SP_MS = 3 * 60 * 60 * 1000; // São Paulo = UTC-3 (sem horário de verão)

/** Início do dia em São Paulo, `diasAtras` dias antes de hoje, como Date (UTC). */
export function inicioDoDiaSP(diasAtras = 0) {
  const agoraSP = new Date(Date.now() - OFFSET_SP_MS);
  return new Date(
    Date.UTC(agoraSP.getUTCFullYear(), agoraSP.getUTCMonth(), agoraSP.getUTCDate() - diasAtras) + OFFSET_SP_MS,
  );
}
