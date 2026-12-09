'use client';

import React, { useEffect } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { FiX } from 'react-icons/fi';

/* ---------- Botão ---------- */

type Variante = 'primario' | 'secundario' | 'perigo' | 'sucesso' | 'fantasma';

export const Botao = styled.button<{ $variante?: Variante; $tamanho?: 'p' | 'm' | 'g'; $bloco?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: ${({ theme }) => theme.raioP};
  font-weight: 600;
  white-space: nowrap;
  transition: background 0.15s, border-color 0.15s, opacity 0.15s, transform 0.05s;
  border: 1px solid transparent;
  width: ${({ $bloco }) => ($bloco ? '100%' : 'auto')};

  ${({ $tamanho = 'm' }) =>
    ({
      p: css`height: 32px; padding: 0 12px; font-size: 13px;`,
      m: css`height: 40px; padding: 0 16px;`,
      g: css`height: 52px; padding: 0 20px; font-size: 16px;`,
    })[$tamanho]}

  ${({ $variante = 'primario', theme }) =>
    ({
      primario: css`background: ${theme.cores.primaria}; color: #fff;
        &:hover:not(:disabled) { background: ${theme.cores.primariaEscura}; }`,
      secundario: css`background: ${theme.cores.superficie}; color: ${theme.cores.texto}; border-color: ${theme.cores.borda};
        &:hover:not(:disabled) { background: ${theme.cores.fundo}; }`,
      perigo: css`background: ${theme.cores.superficie}; color: ${theme.cores.perigo}; border-color: ${theme.cores.perigoClaro};
        &:hover:not(:disabled) { background: ${theme.cores.perigoClaro}; }`,
      sucesso: css`background: ${theme.cores.sucesso}; color: #fff;
        &:hover:not(:disabled) { filter: brightness(0.94); }`,
      fantasma: css`color: ${theme.cores.textoSuave};
        &:hover:not(:disabled) { background: ${theme.cores.fundo}; color: ${theme.cores.texto}; }`,
    })[$variante]}

  &:active:not(:disabled) { transform: translateY(1px); }
  &:disabled { opacity: 0.5; }
`;

export const BotaoIcone = styled.button<{ $ativo?: boolean }>`
  width: 34px;
  height: 34px;
  border-radius: ${({ theme }) => theme.raioP};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.cores.textoSuave};
  font-size: 16px;
  &:hover { background: ${({ theme }) => theme.cores.fundo}; color: ${({ theme }) => theme.cores.texto}; }
`;

/* ---------- Layout ---------- */

export const Pagina = styled.div`
  padding: 28px 32px 32px;
  width: 100%;
  ${({ theme }) => theme.bp.mobile} { padding: 18px 14px 24px; }
`;

const CabecalhoWrap = styled.header`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
  flex-wrap: wrap;

  h1 { font-size: 24px; font-weight: 700; letter-spacing: -0.02em; }
  p { color: ${({ theme }) => theme.cores.textoSuave}; margin-top: 2px; }
`;

export function Cabecalho({ titulo, subtitulo, children }: { titulo: string; subtitulo?: string; children?: React.ReactNode }) {
  return (
    <CabecalhoWrap>
      <div>
        <h1>{titulo}</h1>
        {subtitulo && <p>{subtitulo}</p>}
      </div>
      {children && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{children}</div>}
    </CabecalhoWrap>
  );
}

export const Cartao = styled.section<{ $padding?: number }>`
  background: ${({ theme }) => theme.cores.superficie};
  border: 1px solid ${({ theme }) => theme.cores.borda};
  border-radius: ${({ theme }) => theme.raio};
  padding: ${({ $padding = 20 }) => $padding}px;
`;

export const TituloCartao = styled.h2`
  font-size: 15px;
  font-weight: 650;
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  small { font-weight: 500; color: ${({ theme }) => theme.cores.textoSuave}; font-size: 12px; }
`;

/* ---------- Formulários ---------- */

const campoBase = css`
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border-radius: ${({ theme }) => theme.raioP};
  border: 1px solid ${({ theme }) => theme.cores.borda};
  background: ${({ theme }) => theme.cores.superficie};
  transition: border-color 0.15s, box-shadow 0.15s;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.cores.primaria};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.cores.primariaClara};
  }
  &::placeholder { color: ${({ theme }) => theme.cores.textoClaro}; }
  &[aria-invalid='true'] { border-color: ${({ theme }) => theme.cores.perigo}; }
`;

export const Entrada = styled.input`${campoBase}`;
export const Selecao = styled.select`${campoBase} padding-right: 8px;`;
export const AreaTexto = styled.textarea`${campoBase} height: auto; min-height: 72px; padding: 10px 12px; resize: vertical;`;

const CampoWrap = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  font-weight: 550;

  span.erro { color: ${({ theme }) => theme.cores.perigo}; font-weight: 500; font-size: 12px; }
  .rotulo .req { color: ${({ theme }) => theme.cores.perigo}; margin-left: 2px; }
  span.dica { color: ${({ theme }) => theme.cores.textoSuave}; font-weight: 400; font-size: 12px; }
`;

export function Campo({
  rotulo,
  erro,
  dica,
  obrigatorio,
  children,
  style,
}: {
  rotulo: string;
  erro?: string;
  dica?: string;
  obrigatorio?: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <CampoWrap style={style}>
      <span className="rotulo">
        {rotulo}
        {obrigatorio && (
          <span className="req" aria-hidden>
            *
          </span>
        )}
      </span>
      {children}
      {erro ? <span className="erro">{erro}</span> : dica ? <span className="dica">{dica}</span> : null}
    </CampoWrap>
  );
}

export const Grade = styled.div<{ $colunas?: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $colunas = 2 }) => $colunas}, minmax(0, 1fr));
  gap: 14px;
  ${({ theme }) => theme.bp.mobile} { grid-template-columns: 1fr; }
`;

export const Interruptor = styled.input.attrs({ type: 'checkbox' })`
  appearance: none;
  width: 38px;
  height: 22px;
  border-radius: 999px;
  background: ${({ theme }) => theme.cores.borda};
  position: relative;
  cursor: pointer;
  transition: background 0.15s;
  flex-shrink: 0;

  &::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
    transition: transform 0.15s;
  }
  &:checked { background: ${({ theme }) => theme.cores.sucesso}; }
  &:checked::after { transform: translateX(16px); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

/* ---------- Abas / pílulas ---------- */

export const Abas = styled.div`
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

export const Aba = styled.button<{ $ativa?: boolean }>`
  height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  font-weight: 600;
  font-size: 13px;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid ${({ theme, $ativa }) => ($ativa ? theme.cores.escuro : theme.cores.borda)};
  background: ${({ theme, $ativa }) => ($ativa ? theme.cores.escuro : theme.cores.superficie)};
  color: ${({ theme, $ativa }) => ($ativa ? '#fff' : theme.cores.texto)};

  em {
    font-style: normal;
    font-size: 11px;
    min-width: 20px;
    height: 20px;
    padding: 0 6px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: ${({ $ativa, theme }) => ($ativa ? theme.cores.primaria : theme.cores.fundo)};
    color: ${({ $ativa, theme }) => ($ativa ? '#fff' : theme.cores.textoSuave)};
  }
`;

export const Selo = styled.span<{ $cor?: string; $fundo?: string }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: ${({ $cor, theme }) => $cor ?? theme.cores.textoSuave};
  background: ${({ $fundo, theme }) => $fundo ?? theme.cores.fundo};
  white-space: nowrap;
`;

/* ---------- Estados ---------- */

const girar = keyframes`to { transform: rotate(360deg); }`;

export const Carregando = styled.div<{ $tamanho?: number }>`
  width: ${({ $tamanho = 28 }) => $tamanho}px;
  height: ${({ $tamanho = 28 }) => $tamanho}px;
  border-radius: 50%;
  border: 3px solid ${({ theme }) => theme.cores.borda};
  border-top-color: ${({ theme }) => theme.cores.primaria};
  animation: ${girar} 0.7s linear infinite;
  margin: 40px auto;
`;

const VazioWrap = styled.div`
  text-align: center;
  padding: 48px 16px;
  color: ${({ theme }) => theme.cores.textoSuave};

  .icone { font-size: 36px; margin-bottom: 8px; }
  strong { display: block; color: ${({ theme }) => theme.cores.texto}; font-size: 15px; margin-bottom: 4px; }
`;

export function Vazio({ icone = '🍔', titulo, texto }: { icone?: string; titulo: string; texto?: string }) {
  return (
    <VazioWrap>
      <div className="icone">{icone}</div>
      <strong>{titulo}</strong>
      {texto && <p>{texto}</p>}
    </VazioWrap>
  );
}

/* ---------- Modal ---------- */

const surgir = keyframes`from { opacity: 0; transform: translateY(8px) scale(0.98); } to { opacity: 1; transform: none; }`;

const Fundo = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(17, 19, 23, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 100;
`;

const Janela = styled.div<{ $largura: number }>`
  background: ${({ theme }) => theme.cores.superficie};
  border-radius: 16px;
  width: 100%;
  max-width: ${({ $largura }) => $largura}px;
  max-height: calc(100vh - 32px);
  display: flex;
  flex-direction: column;
  box-shadow: ${({ theme }) => theme.sombraG};
  animation: ${surgir} 0.16s ease-out;

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 20px 14px;
    border-bottom: 1px solid ${({ theme }) => theme.cores.borda};
    h3 { font-size: 17px; font-weight: 700; }
  }
  .corpo { padding: 20px; overflow-y: auto; }
  footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 14px 20px;
    border-top: 1px solid ${({ theme }) => theme.cores.borda};
  }
`;

export function Modal({
  aberto,
  titulo,
  aoFechar,
  children,
  rodape,
  largura = 520,
}: {
  aberto: boolean;
  titulo: string;
  aoFechar: () => void;
  children: React.ReactNode;
  rodape?: React.ReactNode;
  largura?: number;
}) {
  // Trava a rolagem da página enquanto o modal está aberto
  useEffect(() => {
    if (!aberto) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = anterior;
    };
  }, [aberto]);

  // Fecha somente pelo X ou pelos botões do rodapé — clicar fora não fecha,
  // para não perder um pedido ou um formulário preenchido por engano.
  if (!aberto) return null;
  return (
    <Fundo>
      <Janela $largura={largura} role="dialog" aria-modal="true" aria-label={titulo}>
        <header>
          <h3>{titulo}</h3>
          <BotaoIcone onClick={aoFechar} aria-label="Fechar">
            <FiX />
          </BotaoIcone>
        </header>
        <div className="corpo">{children}</div>
        {rodape && <footer>{rodape}</footer>}
      </Janela>
    </Fundo>
  );
}

/* ---------- Tabela ---------- */

export const Tabela = styled.table`
  width: 100%;
  border-collapse: collapse;

  th {
    text-align: left;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: ${({ theme }) => theme.cores.textoSuave};
    padding: 10px 14px;
    border-bottom: 1px solid ${({ theme }) => theme.cores.borda};
    background: #fafbfc;
  }
  td {
    padding: 12px 14px;
    border-bottom: 1px solid ${({ theme }) => theme.cores.borda};
    vertical-align: middle;
  }
  tr:last-child td { border-bottom: 0; }
  tbody tr:hover td { background: #fcfcfd; }
`;
