import type { Categoria, Cliente, ItemPedido, Pedido, Produto } from '@/db/schema';

// Tipos compartilhados entre API e telas (datas chegam como string via JSON)
type Serializado<T> = { [K in keyof T]: T[K] extends Date ? string : T[K] extends Date | null ? string | null : T[K] };

export type ProdutoDTO = Serializado<Produto> & { categoria?: Pick<Categoria, 'id' | 'nome' | 'icone'> };
export type CategoriaDTO = Categoria & { totalProdutos?: number };
export type ClienteDTO = Serializado<Cliente>;
export type PedidoDTO = Serializado<Pedido> & {
  itens: ItemPedido[];
  cliente: ClienteDTO | null;
  operador?: { nome: string } | null;
};

export type DashboardDTO = {
  periodo: { inicio: string; fim: string; dias: number };
  faturamento: number;
  pedidos: number;
  ticketMedio: number;
  cancelados: number;
  comparativo: { faturamento: number | null; pedidos: number | null };
  porDia: { dia: string; faturamento: number; pedidos: number }[];
  porHora: { hora: number; pedidos: number }[];
  porPagamento: { pagamento: string; total: number; pedidos: number }[];
  porTipo: { tipo: string; total: number; pedidos: number }[];
  topProdutos: { nome: string; quantidade: number; total: number }[];
  emAndamento: number;
};
