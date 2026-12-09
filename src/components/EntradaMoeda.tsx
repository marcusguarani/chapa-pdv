'use client';

import React from 'react';
import styled from 'styled-components';
import { Entrada } from './ui';
import { mascararMoeda } from '@/lib/mascaras';

const Wrap = styled.div`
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

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value: string;
  onChange: (valor: string) => void;
};

/** Campo de valor em reais: só aceita dígitos e formata como 1.234,56 enquanto digita. */
export const EntradaMoeda = React.forwardRef<HTMLInputElement, Props>(function EntradaMoeda(
  { value, onChange, placeholder = '0,00', ...resto },
  ref,
) {
  return (
    <Wrap>
      <span>R$</span>
      <Entrada
        ref={ref}
        {...resto}
        value={value}
        placeholder={placeholder}
        inputMode="numeric"
        onChange={(e) => onChange(mascararMoeda(e.target.value))}
      />
    </Wrap>
  );
});
