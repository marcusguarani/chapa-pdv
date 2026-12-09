'use client';

import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import styled from 'styled-components';
import { AreaTexto, Botao, Campo, Entrada, Grade, Interruptor, Modal, Selecao } from '../ui';
import { ImagemProduto } from '../ImagemProduto';
import { REGEX_NOME, filtrarNome, mascararMoeda, moedaParaNumero, numeroParaMoeda } from '@/lib/mascaras';
import type { CategoriaDTO, ProdutoDTO } from '@/lib/tipos';

const schema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, 'Informe o nome do produto')
    .min(2, 'Mínimo de 2 caracteres')
    .max(120, 'Máximo de 120 caracteres')
    .regex(REGEX_NOME, 'Use apenas letras'),
  descricao: z
    .string()
    .trim()
    .min(1, 'Informe a descrição')
    .min(3, 'Mínimo de 3 caracteres')
    .max(500, 'Máximo de 500 caracteres'),
  preco: z
    .string()
    .min(1, 'Informe o preço')
    .refine((v) => moedaParaNumero(v) > 0, 'O preço deve ser maior que zero'),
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

const CampoPreco = styled.div`
  position: relative;
  span {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: ${({ theme }) => theme.cores.textoSuave};
    font-weight: 600;
    pointer-events: none;
  }
  input { padding-left: 38px; text-align: right; font-variant-numeric: tabular-nums; }
`;

const LinhaSwitch = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 550;
  span small { display: block; font-weight: 400; color: ${({ theme }) => theme.cores.textoSuave}; font-size: 12px; }
`;

const Legenda = styled.p`
  font-size: 12px;
  color: ${({ theme }) => theme.cores.textoSuave};
  span { color: ${({ theme }) => theme.cores.perigo}; }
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
  } = useForm<Dados>({ resolver: zodResolver(schema), mode: 'onTouched' });

  useEffect(() => {
    if (!aberto) return;
    reset({
      nome: produto?.nome ?? '',
      descricao: produto?.descricao ?? '',
      preco: produto ? numeroParaMoeda(produto.preco) : '',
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
      nome: d.nome.trim(),
      descricao: d.descricao.trim(),
      preco: moedaParaNumero(d.preco),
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
      <form
        id="form-produto"
        onSubmit={handleSubmit(enviar)}
        style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        noValidate
      >
        <Campo rotulo="Nome" obrigatorio erro={errors.nome?.message}>
          <Controller
            control={control}
            name="nome"
            render={({ field }) => (
              <Entrada
                {...field}
                onChange={(e) => field.onChange(filtrarNome(e.target.value))}
                placeholder="Ex.: Smash Clássico"
                maxLength={120}
                aria-invalid={!!errors.nome}
                autoFocus
              />
            )}
          />
        </Campo>
        <Campo rotulo="Descrição" obrigatorio erro={errors.descricao?.message}>
          <AreaTexto
            {...register('descricao')}
            placeholder="Ingredientes, tamanho…"
            rows={2}
            maxLength={500}
            aria-invalid={!!errors.descricao}
          />
        </Campo>
        <Grade>
          <Campo rotulo="Preço" obrigatorio erro={errors.preco?.message}>
            <Controller
              control={control}
              name="preco"
              render={({ field }) => (
                <CampoPreco>
                  <span>R$</span>
                  <Entrada
                    {...field}
                    onChange={(e) => field.onChange(mascararMoeda(e.target.value))}
                    inputMode="numeric"
                    placeholder="0,00"
                    aria-invalid={!!errors.preco}
                  />
                </CampoPreco>
              )}
            />
          </Campo>
          <Campo rotulo="Categoria" obrigatorio erro={errors.categoriaId?.message}>
            <Selecao {...register('categoriaId')} aria-invalid={!!errors.categoriaId}>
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
            <Entrada {...register('imagemUrl')} placeholder="https://…" aria-invalid={!!errors.imagemUrl} />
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
        <Legenda>
          <span>*</span> Campos obrigatórios
        </Legenda>
      </form>
    </Modal>
  );
}
