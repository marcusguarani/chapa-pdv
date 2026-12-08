'use client';

import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import styled from 'styled-components';
import { AreaTexto, Botao, Campo, Entrada, Grade, Interruptor, Modal, Selecao } from '../ui';
import { ImagemProduto } from '../ImagemProduto';
import type { CategoriaDTO, ProdutoDTO } from '@/lib/tipos';

const schema = z.object({
  nome: z.string().trim().min(2, 'Mínimo de 2 caracteres'),
  descricao: z.string().trim().max(500, 'Máximo de 500 caracteres'),
  preco: z
    .string()
    .trim()
    .min(1, 'Informe o preço')
    .refine((v) => Number(v.replace(',', '.')) > 0, 'Preço inválido'),
  categoriaId: z.string().min(1, 'Selecione uma categoria'),
  imagemUrl: z.string().trim().url('URL inválida').or(z.literal('')),
  ativo: z.boolean(),
  destaque: z.boolean(),
});
type Dados = z.infer<typeof schema>;

export type ProdutoEnvio = {
  nome: string;
  descricao: string;
  preco: number;
  categoriaId: number;
  imagemUrl: string | null;
  ativo: boolean;
  destaque: boolean;
};

const Preview = styled.div`
  display: grid;
  grid-template-columns: 96px 1fr;
  gap: 14px;
  align-items: end;
  .img { border-radius: 10px; overflow: hidden; border: 1px solid ${({ theme }) => theme.cores.borda}; }
`;

const LinhaSwitch = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 550;
  span small { display: block; font-weight: 400; color: ${({ theme }) => theme.cores.textoSuave}; font-size: 12px; }
`;

export function FormProduto({
  aberto,
  produto,
  categorias,
  aoFechar,
  aoSalvar,
}: {
  aberto: boolean;
  produto: ProdutoDTO | null;
  categorias: CategoriaDTO[];
  aoFechar: () => void;
  aoSalvar: (dados: ProdutoEnvio) => Promise<void>;
}) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Dados>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (!aberto) return;
    reset({
      nome: produto?.nome ?? '',
      descricao: produto?.descricao ?? '',
      preco: produto ? produto.preco.toFixed(2).replace('.', ',') : '',
      categoriaId: produto ? String(produto.categoriaId) : '',
      imagemUrl: produto?.imagemUrl ?? '',
      ativo: produto?.ativo ?? true,
      destaque: produto?.destaque ?? false,
    });
  }, [aberto, produto, reset]);

  const url = watch('imagemUrl');
  const catId = Number(watch('categoriaId'));
  const icone = categorias.find((c) => c.id === catId)?.icone;

  const enviar = (d: Dados) =>
    aoSalvar({
      ...d,
      preco: Number(d.preco.replace(',', '.')),
      categoriaId: Number(d.categoriaId),
      imagemUrl: d.imagemUrl || null,
    });

  return (
    <Modal
      aberto={aberto}
      titulo={produto ? 'Editar produto' : 'Novo produto'}
      aoFechar={aoFechar}
      largura={560}
      rodape={
        <>
          <Botao $variante="secundario" onClick={aoFechar} type="button">
            Cancelar
          </Botao>
          <Botao form="form-produto" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Salvando…' : 'Salvar'}
          </Botao>
        </>
      }
    >
      <form id="form-produto" onSubmit={handleSubmit(enviar)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }} noValidate>
        <Campo rotulo="Nome" erro={errors.nome?.message}>
          <Entrada {...register('nome')} placeholder="Ex.: Smash Clássico" autoFocus />
        </Campo>
        <Campo rotulo="Descrição" erro={errors.descricao?.message}>
          <AreaTexto {...register('descricao')} placeholder="Ingredientes, tamanho…" rows={2} />
        </Campo>
        <Grade>
          <Campo rotulo="Preço (R$)" erro={errors.preco?.message}>
            <Entrada {...register('preco')} inputMode="decimal" placeholder="0,00" />
          </Campo>
          <Campo rotulo="Categoria" erro={errors.categoriaId?.message}>
            <Selecao {...register('categoriaId')}>
              <option value="">Selecione</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icone} {c.nome}
                </option>
              ))}
            </Selecao>
          </Campo>
        </Grade>
        <Preview>
          <div className="img">
            <ImagemProduto url={url} icone={icone} semente={produto?.id ?? 1} altura={96} />
          </div>
          <Campo rotulo="URL da imagem (opcional)" erro={errors.imagemUrl?.message} dica="Sem imagem, o ícone da categoria é usado">
            <Entrada {...register('imagemUrl')} placeholder="https://…" />
          </Campo>
        </Preview>
        <Grade>
          <Controller
            control={control}
            name="ativo"
            render={({ field }) => (
              <LinhaSwitch>
                <Interruptor checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />
                <span>
                  Disponível
                  <small>Aparece no caixa</small>
                </span>
              </LinhaSwitch>
            )}
          />
          <Controller
            control={control}
            name="destaque"
            render={({ field }) => (
              <LinhaSwitch>
                <Interruptor checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />
                <span>
                  Destaque
                  <small>Selo “mais pedido”</small>
                </span>
              </LinhaSwitch>
            )}
          />
        </Grade>
      </form>
    </Modal>
  );
}
