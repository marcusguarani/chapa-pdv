'use client';

import styled from 'styled-components';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { Selecao } from './ui';

const Barra = styled.nav`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 14px;
  border-top: 1px solid ${({ theme }) => theme.cores.borda};
  color: ${({ theme }) => theme.cores.textoSuave};
  font-size: 13px;

  .esquerda { display: flex; align-items: center; gap: 8px; }
  .esquerda select { width: 76px; height: 32px; }
  strong { color: ${({ theme }) => theme.cores.texto}; font-weight: 600; }
  .paginas { display: flex; align-items: center; gap: 4px; }

  ${({ theme }) => theme.bp.mobile} {
    justify-content: center;
    .esquerda span.por { display: none; }
  }
`;

const Pagina = styled.button<{ $ativa?: boolean }>`
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
  border-radius: 8px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid ${({ $ativa, theme }) => ($ativa ? theme.cores.escuro : theme.cores.borda)};
  background: ${({ $ativa, theme }) => ($ativa ? theme.cores.escuro : theme.cores.superficie)};
  color: ${({ $ativa, theme }) => ($ativa ? '#fff' : theme.cores.texto)};

  &:hover:not(:disabled) { border-color: ${({ theme }) => theme.cores.escuro}; }
  &:disabled { opacity: 0.4; }
`;

/** Números de página com reticências: 1 … 4 5 6 … 12 */
function paginasVisiveis(atual: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const meio = [atual - 1, atual, atual + 1].filter((p) => p > 1 && p < total);
  const lista: (number | '…')[] = [1];
  if (meio[0] > 2) lista.push('…');
  lista.push(...meio);
  if (meio[meio.length - 1] < total - 1) lista.push('…');
  lista.push(total);
  return lista;
}

export const OPCOES_POR_PAGINA = [10, 20, 50];

export function Paginacao({
  pagina,
  porPagina,
  total,
  aoMudarPagina,
  aoMudarPorPagina,
}: {
  pagina: number;
  porPagina: number;
  total: number;
  aoMudarPagina: (p: number) => void;
  aoMudarPorPagina: (n: number) => void;
}) {
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  const inicio = total === 0 ? 0 : (pagina - 1) * porPagina + 1;
  const fim = Math.min(pagina * porPagina, total);

  return (
    <Barra aria-label="Paginação">
      <div className="esquerda">
        <span>
          Mostrando <strong>{inicio}–{fim}</strong> de <strong>{total}</strong>
        </span>
        <span className="por">· por página</span>
        <Selecao
          value={porPagina}
          onChange={(e) => aoMudarPorPagina(Number(e.target.value))}
          aria-label="Itens por página"
        >
          {OPCOES_POR_PAGINA.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </Selecao>
      </div>

      {totalPaginas > 1 && (
        <div className="paginas">
          <Pagina onClick={() => aoMudarPagina(pagina - 1)} disabled={pagina === 1} aria-label="Página anterior">
            <FiChevronLeft />
          </Pagina>
          {paginasVisiveis(pagina, totalPaginas).map((p, i) =>
            p === '…' ? (
              <span key={`r${i}`} style={{ padding: '0 4px' }}>
                …
              </span>
            ) : (
              <Pagina
                key={p}
                $ativa={p === pagina}
                onClick={() => aoMudarPagina(p)}
                aria-current={p === pagina ? 'page' : undefined}
              >
                {p}
              </Pagina>
            ),
          )}
          <Pagina
            onClick={() => aoMudarPagina(pagina + 1)}
            disabled={pagina === totalPaginas}
            aria-label="Próxima página"
          >
            <FiChevronRight />
          </Pagina>
        </div>
      )}
    </Barra>
  );
}
