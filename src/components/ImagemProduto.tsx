'use client';

import { useState } from 'react';
import styled from 'styled-components';

const CORES = ['#FFE8D6', '#FEF3C7', '#E0F2FE', '#DCFCE7', '#FCE7F3', '#EDE9FE'];

const Caixa = styled.div<{ $fundo: string; $altura: number }>`
  height: ${({ $altura }) => $altura}px;
  width: 100%;
  background: ${({ $fundo }) => $fundo};
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  font-size: ${({ $altura }) => Math.round($altura * 0.42)}px;

  img { width: 100%; height: 100%; object-fit: cover; }
`;

/** Foto do produto ou, se não houver, o ícone da categoria sobre um fundo colorido. */
export function ImagemProduto({
  url,
  icone,
  semente,
  altura = 96,
  className,
}: {
  url?: string | null;
  icone?: string;
  semente: number;
  altura?: number;
  className?: string;
}) {
  const [falhou, setFalhou] = useState(false);
  return (
    <Caixa $fundo={CORES[semente % CORES.length]} $altura={altura} className={className}>
      {url && !falhou ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" loading="lazy" onError={() => setFalhou(true)} />
      ) : (
        <span aria-hidden>{icone ?? '🍔'}</span>
      )}
    </Caixa>
  );
}
