import { z } from 'zod';
import { REGEX_NOME } from './mascaras';

export const categoriaSchema = z.object({
  nome: z.string().trim().min(2, 'mínimo de 2 caracteres').max(60).regex(REGEX_NOME, 'use apenas letras'),
  icone: z.string().trim().min(1).max(8).default('🍔'),
  ordem: z.coerce.number().int().min(0).default(0),
  ativo: z.boolean().default(true),
});

export const produtoSchema = z.object({
  nome: z.string().trim().min(2, 'mínimo de 2 caracteres').max(120).regex(REGEX_NOME, 'use apenas letras'),
  descricao: z.string().trim().min(3, 'informe a descrição').max(500),
  preco: z.coerce.number().positive('o preço deve ser maior que zero').max(99999),
  imagemUrl: z
    .string()
    .trim()
    .url('URL inválida')
    .or(z.literal(''))
    .nullish()
    .transform((v) => v || null),
  categoriaId: z.coerce.number().int().positive('selecione uma categoria'),
  ativo: z.boolean().default(true),
  destaque: z.boolean().default(false),
});

export const novoPedidoSchema = z
  .object({
    tipo: z.enum(['BALCAO', 'MESA', 'DELIVERY']),
    pagamento: z.enum(['PIX', 'DINHEIRO', 'CREDITO', 'DEBITO']),
    mesa: z.coerce.number().int().min(1).max(99).nullish(),
    nomeCliente: z.string().trim().max(120).regex(REGEX_NOME, 'nome do cliente: use apenas letras').or(z.literal('')).nullish(),
    observacao: z.string().trim().max(500).nullish(),
    desconto: z.coerce.number().min(0).default(0),
    taxaEntrega: z.coerce.number().min(0).default(0),
    trocoPara: z.coerce.number().min(0).nullish(),
    cliente: z
      .object({
        nome: z.string().trim().min(2, 'informe o nome do cliente').regex(REGEX_NOME, 'nome do cliente: use apenas letras'),
        telefone: z.string().trim().min(8, 'telefone inválido'),
        endereco: z.string().trim().min(3, 'informe o endereço'),
        bairro: z.string().trim().nullish(),
        referencia: z.string().trim().nullish(),
      })
      .nullish(),
    itens: z
      .array(
        z.object({
          produtoId: z.number().int().positive(),
          quantidade: z.number().int().min(1).max(99),
          observacao: z.string().trim().max(200).nullish(),
        }),
      )
      .min(1, 'adicione ao menos um item'),
  })
  .superRefine((p, ctx) => {
    if (p.tipo === 'MESA' && !p.mesa) ctx.addIssue({ code: 'custom', path: ['mesa'], message: 'selecione a mesa' });
    if (p.tipo === 'DELIVERY' && !p.cliente)
      ctx.addIssue({ code: 'custom', path: ['cliente'], message: 'informe os dados de entrega' });
  });

export const statusSchema = z.object({
  status: z.enum(['RECEBIDO', 'PREPARANDO', 'PRONTO', 'EM_ENTREGA', 'FINALIZADO', 'CANCELADO']),
});

export type NovoPedido = z.infer<typeof novoPedidoSchema>;
