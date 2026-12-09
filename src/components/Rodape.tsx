'use client';

import styled from 'styled-components';

const Wrap = styled.footer`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 16px 32px;
  border-top: 1px solid ${({ theme }) => theme.cores.borda};
  background: ${({ theme }) => theme.cores.superficie};
  color: ${({ theme }) => theme.cores.textoSuave};
  font-size: 13px;

  a { color: ${({ theme }) => theme.cores.texto}; font-weight: 600; }
  a:hover { color: ${({ theme }) => theme.cores.primaria}; }

  ${({ theme }) => theme.bp.mobile} {
    flex-direction: column;
    text-align: center;
    padding: 14px 16px;
    font-size: 12px;
  }
`;

export function Rodape() {
  return (
    <Wrap>
      <span>© {new Date().getFullYear()} Chapa PDV. Todos os direitos reservados.</span>
      <span>
        Desenvolvido por{' '}
        <a href="https://marcusguarani.com.br" target="_blank" rel="noopener noreferrer">
          Marcus Guarani
        </a>
      </span>
    </Wrap>
  );
}
