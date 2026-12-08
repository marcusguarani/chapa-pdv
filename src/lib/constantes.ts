import type { FormaPagamento, StatusPedido, TipoPedido } from '@/db/schema';

export const STATUS: Record<StatusPedido, { label: string; cor: string; fundo: string }> = {
  RECEBIDO: { label: 'Recebido', cor: '#B45309', fundo: '#FEF3C7' },
  PREPARANDO: { label: 'Preparando', cor: '#C2410C', fundo: '#FFEDD5' },
  PRONTO: { label: 'Pronto', cor: '#1D4ED8', fundo: '#DBEAFE' },
  EM_ENTREGA: { label: 'Em entrega', cor: '#6D28D9', fundo: '#EDE9FE' },
  FINALIZADO: { label: 'Finalizado', cor: '#15803D', fundo: '#DCFCE7' },
  CANCELADO: { label: 'Cancelado', cor: '#B91C1C', fundo: '#FEE2E2' },
};

export const ORDEM_STATUS: StatusPedido[] = ['RECEBIDO', 'PREPARANDO', 'PRONTO', 'EM_ENTREGA', 'FINALIZADO', 'CANCELADO'];
export const STATUS_ATIVOS: StatusPedido[] = ['RECEBIDO', 'PREPARANDO', 'PRONTO', 'EM_ENTREGA'];

/** Próximo passo natural do pedido (o botão principal do card). */
export function proximoStatus(status: StatusPedido, tipo: TipoPedido): StatusPedido | null {
  switch (status) {
    case 'RECEBIDO':
      return 'PREPARANDO';
    case 'PREPARANDO':
      return 'PRONTO';
    case 'PRONTO':
      return tipo === 'DELIVERY' ? 'EM_ENTREGA' : 'FINALIZADO';
    case 'EM_ENTREGA':
      return 'FINALIZADO';
    default:
      return null;
  }
}

export const TIPOS: Record<TipoPedido, string> = {
  BALCAO: 'Balcão',
  MESA: 'Mesa',
  DELIVERY: 'Delivery',
};

export const PAGAMENTOS: Record<FormaPagamento, string> = {
  PIX: 'PIX',
  DINHEIRO: 'Dinheiro',
  CREDITO: 'Crédito',
  DEBITO: 'Débito',
};

export const TAXA_ENTREGA_PADRAO = 6;
export const TOTAL_MESAS = 12;

/** Texto do botão que leva o pedido ao próximo status. */
export const ACAO_STATUS: Partial<Record<StatusPedido, string>> = {
  PREPARANDO: 'Iniciar preparo',
  PRONTO: 'Marcar pronto',
  EM_ENTREGA: 'Saiu p/ entrega',
  FINALIZADO: 'Finalizar',
};
