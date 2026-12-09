'use client';

import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import styled from 'styled-components';
import { Botao, Campo, Entrada, Grade, Modal } from '../ui';
import { REGEX_NOME, filtrarNome } from '@/lib/mascaras';
import type { CategoriaDTO } from '@/lib/tipos';

const ICONES = ['🍔', '🍟', '🥔', '🥤', '🍦', '🍕', '🌭', '🥗', '🍗', '🍺', '☕', '🍰'];

const schema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, 'Informe o nome da categoria')
    .min(2, 'Mínimo de 2 caracteres')
    .max(60, 'Máximo de 60 caracteres')
    .regex(REGEX_NOME, 'Use apenas letras'),
  icone: z.string().min(1, 'Escolha um ícone'),
  ordem: z.string().min(1, 'Informe a ordem').regex(/^\d+$/, 'Use um número inteiro'),
});
type Dados = z.infer<typeof schema>;

const Icones = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  button {
    width: 40px; height: 40px; border-radius: 10px; font-size: 20px;
    border: 1.5px solid ${({ theme }) => theme.cores.borda};
  }
  button[aria-pressed='true'] { border-color: ${({ theme }) => theme.cores.primaria}; background: ${({ theme }) => theme.cores.primariaClara}; }
`;

const Legenda = styled.p`
  font-size: 12px;
  color: ${({ theme }) => theme.cores.textoSuave};
  span { color: ${({ theme }) => theme.cores.perigo}; }
`;

export function FormCategoria({
  aberto,
  categoria,
  proximaOrdem,
  aoFechar,
  aoSalvar,
}: {
  aberto: boolean;
  categoria: CategoriaDTO | null;
  proximaOrdem: number;
  aoFechar: () => void;
  aoSalvar: (dados: { nome: string; icone: string; ordem: number }) => Promise<void>;
}) {
  const {
    handleSubmit,
    reset,
    watch,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Dados>({ resolver: zodResolver(schema), mode: 'onTouched' });

  useEffect(() => {
    if (aberto)
      reset({
        nome: categoria?.nome ?? '',
        icone: categoria?.icone ?? '🍔',
        ordem: String(categoria?.ordem ?? proximaOrdem),
      });
  }, [aberto, categoria, proximaOrdem, reset]);

  const icone = watch('icone');

  return (
    <Modal
      aberto={aberto}
      titulo={categoria ? 'Editar categoria' : 'Nova categoria'}
      aoFechar={aoFechar}
      largura={460}
      rodape={
        <>
          <Botao $variante="secundario" type="button" onClick={aoFechar}>
            Cancelar
          </Botao>
          <Botao form="form-categoria" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Salvando…' : 'Salvar'}
          </Botao>
        </>
      }
    >
      <form
        id="form-categoria"
        noValidate
        style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        onSubmit={handleSubmit((d) => aoSalvar({ nome: d.nome.trim(), icone: d.icone, ordem: Number(d.ordem) }))}
      >
        <Grade $colunas={3}>
          <Campo rotulo="Nome" obrigatorio erro={errors.nome?.message} style={{ gridColumn: 'span 2' }}>
            <Controller
              control={control}
              name="nome"
              render={({ field }) => (
                <Entrada
                  {...field}
                  onChange={(e) => field.onChange(filtrarNome(e.target.value))}
                  placeholder="Ex.: Lanches"
                  maxLength={60}
                  aria-invalid={!!errors.nome}
                  autoFocus
                />
              )}
            />
          </Campo>
          <Campo rotulo="Ordem" erro={errors.ordem?.message}>
            <Controller
              control={control}
              name="ordem"
              render={({ field }) => (
                <Entrada
                  {...field}
                  onChange={(e) => field.onChange(e.target.value.replace(/\D/g, '').slice(0, 3))}
                  inputMode="numeric"
                  aria-invalid={!!errors.ordem}
                />
              )}
            />
          </Campo>
        </Grade>
        <Campo rotulo="Ícone" erro={errors.icone?.message}>
          <Icones>
            {ICONES.map((i) => (
              <button type="button" key={i} aria-pressed={icone === i} onClick={() => setValue('icone', i)}>
                {i}
              </button>
            ))}
          </Icones>
        </Campo>
        <Legenda>
          <span>*</span> Campos obrigatórios
        </Legenda>
      </form>
    </Modal>
  );
}
