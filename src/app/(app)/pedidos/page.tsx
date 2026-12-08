'use client';

import { useState } from 'react';
import styled from 'styled-components';
import useSWR from 'swr';
import { FiSearch } from 'react-icons/fi';
import { Aba, Abas, Cabecalho, Carregando, Entrada, Pagina, Selecao, Vazio } from '@/components/ui';
import { CardPedido } from '@/components/pedidos/CardPedido';
import { useToast } from '@/components/Toast';
import { ORDEM_STATUS, STATUS, STATUS_ATIVOS } from '@/lib/constantes';
import { api } from '@/lib/fetcher';
import { numeroPedido } from '@/lib/formato';
import type { PedidoDTO } from '@/lib/tipos';
import type { StatusPedido } from '@/db/schema';

const Filtros = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
  flex-wrap: wrap;

  .direita { display: flex; gap: 8px; }
  .busca { position: relative; width: 240px; }
  .busca svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: ${({ theme }) => theme.cores.textoClaro}; }
  .busca input { padding-left: 36px; }
  select { width: 130px; }

  ${({ theme }) => theme.bp.mobile} {
    .direita { width: 100%; }
    .busca { flex: 1; width: auto; }
  }
`;

const Quadro = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(240px, 1fr));
  gap: 16px;
  align-items: start;
  overflow-x: auto;
  padding-bottom: 8px;

  ${({ theme }) => theme.bp.mobile} { grid-template-columns: 1fr; }
`;

const Coluna = styled.section<{ $cor: string }>`
  background: #eceef1;
  border-radius: 14px;
  padding: 10px;
  min-height: 200px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  h2 {
    display: flex; align-items: center; justify-content: space-between;
    font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
    padding: 4px 6px;
    &::before { content: ''; width: 8px; height: 8px; border-radius: 50%; background: ${({ $cor }) => $cor}; margin-right: 8px; }
    span { flex: 1; }
    em { font-style: normal; color: ${({ theme }) => theme.cores.textoSuave}; }
  }
  .vazio { text-align: center; color: ${({ theme }) => theme.cores.textoClaro}; font-size: 13px; padding: 24px 0; }
`;

const Lista = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
`;

type Filtro = 'ATIVOS' | StatusPedido | 'TODOS';

export default function PedidosPage() {
  const toast = useToast();
  const [filtro, setFiltro] = useState<Filtro>('ATIVOS');
  const [periodo, setPeriodo] = useState('hoje');
  const [busca, setBusca] = useState('');

  const query = new URLSearchParams({ status: filtro, periodo, ...(busca.trim() ? { busca: busca.trim() } : {}) });
  const { data: pedidos, isLoading, mutate } = useSWR<PedidoDTO[]>(`/api/pedidos?${query}`, { refreshInterval: 10_000 });
  const { data: resumo, mutate: mutarResumo } = useSWR<Record<string, number>>('/api/pedidos/resumo', {
    refreshInterval: 10_000,
  });

  const totalAtivos = STATUS_ATIVOS.reduce((n, s) => n + (resumo?.[s] ?? 0), 0);

  const mudarStatus = async (pedido: PedidoDTO, status: StatusPedido) => {
    // Atualização otimista: o card já muda de coluna antes da resposta
    await mutate(
      async (atual) => {
        await api(`/api/pedidos/${pedido.id}`, { method: 'PATCH', json: { status } });
        return atual?.map((p) => (p.id === pedido.id ? { ...p, status } : p));
      },
      {
        optimisticData: (atual) => (atual ?? []).map((p) => (p.id === pedido.id ? { ...p, status } : p)),
        rollbackOnError: true,
        revalidate: true,
      },
    ).then(
      () => toast.sucesso(`${numeroPedido(pedido.id)} → ${STATUS[status].label}`),
      (e: Error) => toast.erro(e.message),
    );
    mutarResumo();
  };

  return (
    <Pagina>
      <Cabecalho titulo="Pedidos" subtitulo="Acompanhe a fila da cozinha e o histórico de vendas" />

      <Filtros>
        <Abas>
          <Aba $ativa={filtro === 'ATIVOS'} onClick={() => setFiltro('ATIVOS')}>
            Em andamento <em>{totalAtivos}</em>
          </Aba>
          {(['FINALIZADO', 'CANCELADO'] as StatusPedido[]).map((s) => (
            <Aba key={s} $ativa={filtro === s} onClick={() => setFiltro(s)}>
              {STATUS[s].label}s
            </Aba>
          ))}
          <Aba $ativa={filtro === 'TODOS'} onClick={() => setFiltro('TODOS')}>
            Todos
          </Aba>
        </Abas>
        <div className="direita">
          <div className="busca">
            <FiSearch />
            <Entrada placeholder="Nº ou cliente" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </div>
          {filtro !== 'ATIVOS' && (
            <Selecao value={periodo} onChange={(e) => setPeriodo(e.target.value)} aria-label="Período">
              <option value="hoje">Hoje</option>
              <option value="7d">7 dias</option>
              <option value="30d">30 dias</option>
            </Selecao>
          )}
        </div>
      </Filtros>

      {isLoading && !pedidos ? (
        <Carregando />
      ) : filtro === 'ATIVOS' ? (
        <Quadro>
          {STATUS_ATIVOS.map((s) => {
            const daColuna = (pedidos ?? []).filter((p) => p.status === s);
            return (
              <Coluna key={s} $cor={STATUS[s].cor}>
                <h2>
                  <span>{STATUS[s].label}</span>
                  <em>{daColuna.length}</em>
                </h2>
                {daColuna.length === 0 ? (
                  <div className="vazio">Nenhum pedido</div>
                ) : (
                  daColuna.map((p) => <CardPedido key={p.id} pedido={p} aoMudarStatus={(st) => mudarStatus(p, st)} />)
                )}
              </Coluna>
            );
          })}
        </Quadro>
      ) : !pedidos?.length ? (
        <Vazio icone="🧾" titulo="Nenhum pedido encontrado" texto="Ajuste os filtros ou o período." />
      ) : (
        <Lista>
          {[...pedidos]
            .sort((a, b) => ORDEM_STATUS.indexOf(a.status) - ORDEM_STATUS.indexOf(b.status) || b.id - a.id)
            .map((p) => (
              <CardPedido key={p.id} pedido={p} aoMudarStatus={(st) => mudarStatus(p, st)} />
            ))}
        </Lista>
      )}
    </Pagina>
  );
}
