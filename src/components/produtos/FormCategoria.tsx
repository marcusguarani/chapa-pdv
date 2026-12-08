'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import styled from 'styled-components';
import { Botao, Campo, Entrada, Grade, Modal } from '../ui';
import type { CategoriaDTO } from '@/lib/tipos';

const ICONES = ['🍔', '🍟', '🥔', '🥤', '🍦', '🍕', '🌭', '🥗', '🍗', '🍺', '☕', '🍰'];

const schema = z.object({
  nome: z.string().trim().min(2, 'Mínimo de 2 caracteres').max(60),
  icone: z.string().min(1),
  ordem: z.string().regex(/^\d+$/, 'Use um número inteiro'),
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
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Dados>({ resolver: zodResolver(schema) });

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
        onSubmit={handleSubmit((d) => aoSalvar({ ...d, ordem: Number(d.ordem) }))}
      >
        <Grade $colunas={3}>
          <Campo rotulo="Nome" erro={errors.nome?.message} style={{ gridColumn: 'span 2' }}>
            <Entrada {...register('nome')} placeholder="Ex.: Lanches" autoFocus />
          </Campo>
          <Campo rotulo="Ordem" erro={errors.ordem?.message}>
            <Entrada {...register('ordem')} inputMode="numeric" />
          </Campo>
        </Grade>
        <Campo rotulo="Ícone">
          <Icones>
            {ICONES.map((i) => (
              <button type="button" key={i} aria-pressed={icone === i} onClick={() => setValue('icone', i)}>
                {i}
              </button>
            ))}
          </Icones>
        </Campo>
      </form>
    </Modal>
  );
}
