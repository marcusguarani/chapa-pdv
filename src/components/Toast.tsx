'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { FiAlertCircle, FiCheckCircle } from 'react-icons/fi';

type Aviso = { id: number; tipo: 'ok' | 'erro'; texto: string };
type Ctx = { sucesso: (t: string) => void; erro: (t: string) => void };

const ToastCtx = createContext<Ctx>({ sucesso: () => {}, erro: () => {} });
export const useToast = () => useContext(ToastCtx);

const entrar = keyframes`from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; }`;

const Pilha = styled.div`
  position: fixed;
  right: 20px;
  bottom: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 200;
  ${({ theme }) => theme.bp.mobile} { left: 12px; right: 12px; bottom: 80px; }
`;

const Item = styled.div<{ $tipo: Aviso['tipo'] }>`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 260px;
  max-width: 420px;
  padding: 12px 16px;
  border-radius: 10px;
  background: ${({ theme }) => theme.cores.escuro};
  color: #fff;
  box-shadow: ${({ theme }) => theme.sombraG};
  animation: ${entrar} 0.18s ease-out;
  font-weight: 500;

  svg { flex-shrink: 0; font-size: 18px; color: ${({ $tipo, theme }) => ($tipo === 'ok' ? '#4ADE80' : '#F87171')}; }
`;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);

  const mostrar = useCallback((tipo: Aviso['tipo'], texto: string) => {
    const id = Date.now() + Math.random();
    setAvisos((a) => [...a, { id, tipo, texto }]);
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 3500);
  }, []);

  const valor = React.useMemo(
    () => ({ sucesso: (t: string) => mostrar('ok', t), erro: (t: string) => mostrar('erro', t) }),
    [mostrar],
  );

  return (
    <ToastCtx.Provider value={valor}>
      {children}
      <Pilha aria-live="polite">
        {avisos.map((a) => (
          <Item key={a.id} $tipo={a.tipo}>
            {a.tipo === 'ok' ? <FiCheckCircle /> : <FiAlertCircle />}
            {a.texto}
          </Item>
        ))}
      </Pilha>
    </ToastCtx.Provider>
  );
}
