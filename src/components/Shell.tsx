'use client';

import React, { createContext, useContext } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import styled from 'styled-components';
import useSWR from 'swr';
import { FiBox, FiGrid, FiLogOut, FiMonitor, FiClipboard } from 'react-icons/fi';
import { Logo } from './marca/Logo';
import { Rodape } from './Rodape';
import { api } from '@/lib/fetcher';
import type { Sessao } from '@/lib/session';

const SessaoCtx = createContext<Sessao | null>(null);
export const useSessao = () => useContext(SessaoCtx)!;

const LARGURA = 232;

const Lateral = styled.aside`
  position: fixed;
  inset: 0 auto 0 0;
  width: ${LARGURA}px;
  background: ${({ theme }) => theme.cores.escuro};
  color: #D1D5DB;
  display: flex;
  flex-direction: column;
  padding: 20px 14px;
  z-index: 20;

  .logo { padding: 4px 8px 24px; }
  nav { display: flex; flex-direction: column; gap: 4px; flex: 1; }

  ${({ theme }) => theme.bp.mobile} {
    inset: auto 0 0 0;
    width: 100%;
    height: 64px;
    padding: 0 6px;
    flex-direction: row;
    border-top: 1px solid ${({ theme }) => theme.cores.escuro3};

    .logo, .usuario { display: none; }
    nav { flex-direction: row; justify-content: space-around; align-items: center; gap: 0; }
  }
`;

const ItemMenu = styled(Link)<{ $ativo: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  height: 42px;
  padding: 0 12px;
  border-radius: 10px;
  font-weight: 550;
  color: ${({ $ativo }) => ($ativo ? '#fff' : '#AEB4BE')};
  background: ${({ $ativo, theme }) => ($ativo ? theme.cores.escuro3 : 'transparent')};
  position: relative;
  transition: background 0.15s, color 0.15s;

  svg { font-size: 18px; color: ${({ $ativo, theme }) => ($ativo ? theme.cores.primaria : 'inherit')}; }
  &:hover { background: ${({ theme }) => theme.cores.escuro2}; color: #fff; }

  .badge {
    margin-left: auto;
    min-width: 22px; height: 22px; padding: 0 6px;
    border-radius: 999px;
    background: ${({ theme }) => theme.cores.primaria};
    color: #fff; font-size: 11px; font-weight: 700;
    display: inline-flex; align-items: center; justify-content: center;
  }

  ${({ theme }) => theme.bp.mobile} {
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    height: 54px;
    min-width: 64px;
    padding: 0 6px;
    font-size: 11px;
    background: transparent;
    &:hover { background: transparent; }
    .badge { position: absolute; top: 2px; right: 8px; margin: 0; min-width: 18px; height: 18px; font-size: 10px; }
  }
`;

const Usuario = styled.div`
  border-top: 1px solid ${({ theme }) => theme.cores.escuro3};
  padding: 14px 8px 0;
  display: flex;
  align-items: center;
  gap: 10px;

  .avatar {
    width: 34px; height: 34px; border-radius: 50%;
    background: ${({ theme }) => theme.cores.escuro3};
    color: #fff; font-weight: 700;
    display: flex; align-items: center; justify-content: center;
  }
  .info { flex: 1; min-width: 0; }
  strong { display: block; color: #fff; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  span { font-size: 12px; color: #8A919C; }
  button { color: #8A919C; font-size: 18px; padding: 6px; border-radius: 8px; }
  button:hover { color: #fff; background: ${({ theme }) => theme.cores.escuro2}; }
`;

const Principal = styled.div`
  margin-left: ${LARGURA}px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;

  > main { flex: 1; min-width: 0; }

  ${({ theme }) => theme.bp.mobile} { margin-left: 0; padding-bottom: 64px; }
`;

const FaixaDemo = styled.div`
  background: ${({ theme }) => theme.cores.primariaClara};
  color: #7C3F12;
  font-size: 13px;
  padding: 8px 16px;
  text-align: center;
  border-bottom: 1px solid #FFD9BD;
  strong { font-weight: 700; }
`;

const TopoMobile = styled.div`
  display: none;
  ${({ theme }) => theme.bp.mobile} {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 14px;
    background: ${({ theme }) => theme.cores.escuro};
    button { color: #AEB4BE; font-size: 18px; padding: 6px; }
  }
`;

const ROLES: Record<Sessao['role'], string> = { ADMIN: 'Administrador', OPERADOR: 'Operador', DEMO: 'Demonstração' };

export function Shell({ sessao, children }: { sessao: Sessao; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: resumo } = useSWR<Record<string, number>>('/api/pedidos/resumo', { refreshInterval: 20_000 });
  const ativos = ['RECEBIDO', 'PREPARANDO', 'PRONTO', 'EM_ENTREGA'].reduce((n, s) => n + (resumo?.[s] ?? 0), 0);

  const sair = async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => null);
    router.replace('/login');
    router.refresh();
  };

  const itens = [
    { href: '/dashboard', rotulo: 'Dashboard', icone: <FiGrid /> },
    { href: '/caixa', rotulo: 'Caixa', icone: <FiMonitor /> },
    { href: '/pedidos', rotulo: 'Pedidos', icone: <FiClipboard />, badge: ativos },
    { href: '/produtos', rotulo: 'Produtos', icone: <FiBox /> },
  ];

  return (
    <SessaoCtx.Provider value={sessao}>
      <Lateral>
        <div className="logo">
          <Logo claro />
        </div>
        <nav>
          {itens.map((i) => (
            <ItemMenu key={i.href} href={i.href} $ativo={pathname.startsWith(i.href)}>
              {i.icone}
              {i.rotulo}
              {!!i.badge && <span className="badge">{i.badge}</span>}
            </ItemMenu>
          ))}
        </nav>
        <Usuario className="usuario">
          <div className="avatar">{sessao.nome.charAt(0)}</div>
          <div className="info">
            <strong>{sessao.nome}</strong>
            <span>{ROLES[sessao.role]}</span>
          </div>
          <button onClick={sair} title="Sair" aria-label="Sair">
            <FiLogOut />
          </button>
        </Usuario>
      </Lateral>

      <Principal style={{ '--faixa': sessao.role === 'DEMO' ? '37px' : '0px' } as React.CSSProperties}>
        <TopoMobile>
          <Logo claro />
          <button onClick={sair} aria-label="Sair">
            <FiLogOut />
          </button>
        </TopoMobile>
        {sessao.role === 'DEMO' && (
          <FaixaDemo>
            <strong>Modo demonstração</strong> — fique à vontade para criar pedidos e produtos.
          </FaixaDemo>
        )}
        <main>{children}</main>
        <Rodape />
      </Principal>
    </SessaoCtx.Provider>
  );
}
