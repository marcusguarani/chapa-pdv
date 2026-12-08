CREATE TYPE "public"."forma_pagamento" AS ENUM('PIX', 'DINHEIRO', 'CREDITO', 'DEBITO');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('ADMIN', 'OPERADOR', 'DEMO');--> statement-breakpoint
CREATE TYPE "public"."status_pedido" AS ENUM('RECEBIDO', 'PREPARANDO', 'PRONTO', 'EM_ENTREGA', 'FINALIZADO', 'CANCELADO');--> statement-breakpoint
CREATE TYPE "public"."tipo_pedido" AS ENUM('BALCAO', 'MESA', 'DELIVERY');--> statement-breakpoint
CREATE TABLE "categorias" (
	"id" serial PRIMARY KEY NOT NULL,
	"nome" varchar(60) NOT NULL,
	"icone" varchar(8) DEFAULT '🍔' NOT NULL,
	"ordem" integer DEFAULT 0 NOT NULL,
	"ativo" boolean DEFAULT true NOT NULL,
	CONSTRAINT "categorias_nome_unique" UNIQUE("nome")
);
--> statement-breakpoint
CREATE TABLE "clientes" (
	"id" serial PRIMARY KEY NOT NULL,
	"nome" varchar(120) NOT NULL,
	"telefone" varchar(20) NOT NULL,
	"endereco" text,
	"bairro" varchar(80),
	"referencia" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "clientes_telefone_unique" UNIQUE("telefone")
);
--> statement-breakpoint
CREATE TABLE "itens_pedido" (
	"id" serial PRIMARY KEY NOT NULL,
	"pedido_id" integer NOT NULL,
	"produto_id" integer NOT NULL,
	"nome" varchar(120) NOT NULL,
	"preco_unit" numeric(10, 2) NOT NULL,
	"quantidade" integer NOT NULL,
	"total" numeric(10, 2) NOT NULL,
	"observacao" text
);
--> statement-breakpoint
CREATE TABLE "pedidos" (
	"id" serial PRIMARY KEY NOT NULL,
	"tipo" "tipo_pedido" DEFAULT 'BALCAO' NOT NULL,
	"status" "status_pedido" DEFAULT 'RECEBIDO' NOT NULL,
	"pagamento" "forma_pagamento" DEFAULT 'PIX' NOT NULL,
	"mesa" integer,
	"nome_cliente" varchar(120),
	"observacao" text,
	"subtotal" numeric(10, 2) NOT NULL,
	"taxa_entrega" numeric(10, 2) DEFAULT 0 NOT NULL,
	"desconto" numeric(10, 2) DEFAULT 0 NOT NULL,
	"total" numeric(10, 2) NOT NULL,
	"troco_para" numeric(10, 2),
	"cliente_id" integer,
	"operador_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "produtos" (
	"id" serial PRIMARY KEY NOT NULL,
	"nome" varchar(120) NOT NULL,
	"descricao" text DEFAULT '' NOT NULL,
	"preco" numeric(10, 2) NOT NULL,
	"imagem_url" text,
	"ativo" boolean DEFAULT true NOT NULL,
	"destaque" boolean DEFAULT false NOT NULL,
	"categoria_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id" serial PRIMARY KEY NOT NULL,
	"nome" varchar(120) NOT NULL,
	"login" varchar(60) NOT NULL,
	"senha_hash" text NOT NULL,
	"role" "role" DEFAULT 'OPERADOR' NOT NULL,
	"ativo" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usuarios_login_unique" UNIQUE("login")
);
--> statement-breakpoint
ALTER TABLE "itens_pedido" ADD CONSTRAINT "itens_pedido_pedido_id_pedidos_id_fk" FOREIGN KEY ("pedido_id") REFERENCES "public"."pedidos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "itens_pedido" ADD CONSTRAINT "itens_pedido_produto_id_produtos_id_fk" FOREIGN KEY ("produto_id") REFERENCES "public"."produtos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_cliente_id_clientes_id_fk" FOREIGN KEY ("cliente_id") REFERENCES "public"."clientes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_operador_id_usuarios_id_fk" FOREIGN KEY ("operador_id") REFERENCES "public"."usuarios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "produtos" ADD CONSTRAINT "produtos_categoria_id_categorias_id_fk" FOREIGN KEY ("categoria_id") REFERENCES "public"."categorias"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "itens_pedido_idx" ON "itens_pedido" USING btree ("pedido_id");--> statement-breakpoint
CREATE INDEX "pedidos_status_idx" ON "pedidos" USING btree ("status");--> statement-breakpoint
CREATE INDEX "pedidos_created_idx" ON "pedidos" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "produtos_categoria_idx" ON "produtos" USING btree ("categoria_id");