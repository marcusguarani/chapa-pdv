import {
  boolean,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

const dinheiro = (nome: string) => numeric(nome, { precision: 10, scale: 2, mode: 'number' });

export const roleEnum = pgEnum('role', ['ADMIN', 'OPERADOR', 'DEMO']);
export const tipoPedidoEnum = pgEnum('tipo_pedido', ['BALCAO', 'MESA', 'DELIVERY']);
export const statusPedidoEnum = pgEnum('status_pedido', [
  'RECEBIDO',
  'PREPARANDO',
  'PRONTO',
  'EM_ENTREGA',
  'FINALIZADO',
  'CANCELADO',
]);
export const formaPagamentoEnum = pgEnum('forma_pagamento', ['PIX', 'DINHEIRO', 'CREDITO', 'DEBITO']);

export const usuarios = pgTable('usuarios', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 120 }).notNull(),
  login: varchar('login', { length: 60 }).notNull().unique(),
  senhaHash: text('senha_hash').notNull(),
  role: roleEnum('role').notNull().default('OPERADOR'),
  ativo: boolean('ativo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const categorias = pgTable('categorias', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 60 }).notNull().unique(),
  icone: varchar('icone', { length: 8 }).notNull().default('🍔'),
  ordem: integer('ordem').notNull().default(0),
  ativo: boolean('ativo').notNull().default(true),
});

export const produtos = pgTable(
  'produtos',
  {
    id: serial('id').primaryKey(),
    nome: varchar('nome', { length: 120 }).notNull(),
    descricao: text('descricao').notNull().default(''),
    preco: dinheiro('preco').notNull(),
    imagemUrl: text('imagem_url'),
    ativo: boolean('ativo').notNull().default(true),
    destaque: boolean('destaque').notNull().default(false),
    categoriaId: integer('categoria_id')
      .notNull()
      .references(() => categorias.id),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('produtos_categoria_idx').on(t.categoriaId)],
);

export const clientes = pgTable('clientes', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 120 }).notNull(),
  telefone: varchar('telefone', { length: 20 }).notNull().unique(),
  endereco: text('endereco'),
  bairro: varchar('bairro', { length: 80 }),
  referencia: text('referencia'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const pedidos = pgTable(
  'pedidos',
  {
    id: serial('id').primaryKey(),
    tipo: tipoPedidoEnum('tipo').notNull().default('BALCAO'),
    status: statusPedidoEnum('status').notNull().default('RECEBIDO'),
    pagamento: formaPagamentoEnum('pagamento').notNull().default('PIX'),
    mesa: integer('mesa'),
    nomeCliente: varchar('nome_cliente', { length: 120 }),
    observacao: text('observacao'),
    subtotal: dinheiro('subtotal').notNull(),
    taxaEntrega: dinheiro('taxa_entrega').notNull().default(0),
    desconto: dinheiro('desconto').notNull().default(0),
    total: dinheiro('total').notNull(),
    trocoPara: dinheiro('troco_para'),
    clienteId: integer('cliente_id').references(() => clientes.id),
    operadorId: integer('operador_id')
      .notNull()
      .references(() => usuarios.id),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('pedidos_status_idx').on(t.status), index('pedidos_created_idx').on(t.createdAt)],
);

export const itensPedido = pgTable(
  'itens_pedido',
  {
    id: serial('id').primaryKey(),
    pedidoId: integer('pedido_id')
      .notNull()
      .references(() => pedidos.id, { onDelete: 'cascade' }),
    produtoId: integer('produto_id')
      .notNull()
      .references(() => produtos.id),
    nome: varchar('nome', { length: 120 }).notNull(),
    precoUnit: dinheiro('preco_unit').notNull(),
    quantidade: integer('quantidade').notNull(),
    total: dinheiro('total').notNull(),
    observacao: text('observacao'),
  },
  (t) => [index('itens_pedido_idx').on(t.pedidoId)],
);

export const categoriasRelations = relations(categorias, ({ many }) => ({
  produtos: many(produtos),
}));

export const produtosRelations = relations(produtos, ({ one }) => ({
  categoria: one(categorias, { fields: [produtos.categoriaId], references: [categorias.id] }),
}));

export const pedidosRelations = relations(pedidos, ({ one, many }) => ({
  cliente: one(clientes, { fields: [pedidos.clienteId], references: [clientes.id] }),
  operador: one(usuarios, { fields: [pedidos.operadorId], references: [usuarios.id] }),
  itens: many(itensPedido),
}));

export const itensPedidoRelations = relations(itensPedido, ({ one }) => ({
  pedido: one(pedidos, { fields: [itensPedido.pedidoId], references: [pedidos.id] }),
}));

export type Usuario = typeof usuarios.$inferSelect;
export type Categoria = typeof categorias.$inferSelect;
export type Produto = typeof produtos.$inferSelect;
export type Cliente = typeof clientes.$inferSelect;
export type Pedido = typeof pedidos.$inferSelect;
export type ItemPedido = typeof itensPedido.$inferSelect;
export type StatusPedido = (typeof statusPedidoEnum.enumValues)[number];
export type TipoPedido = (typeof tipoPedidoEnum.enumValues)[number];
export type FormaPagamento = (typeof formaPagamentoEnum.enumValues)[number];
export type Role = (typeof roleEnum.enumValues)[number];
