'use client';

import { useState } from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import useSWR from 'swr';
import { FiArrowDownRight, FiArrowUpRight, FiClipboard, FiDollarSign, FiShoppingBag, FiTrendingUp, FiXCircle } from 'react-icons/fi';
import { Aba, Abas, Cabecalho, Carregando, Cartao, Pagina, TituloCartao, Vazio } from '@/components/ui';
import { BarraSegmentada, GraficoFaturamento, GraficoHorarios, SERIES } from '@/components/dashboard/Graficos';
import { useSessao } from '@/components/Shell';
import { PAGAMENTOS, TIPOS } from '@/lib/constantes';
import { brl } from '@/lib/formato';
import type { DashboardDTO } from '@/lib/tipos';
import type { FormaPagamento, TipoPedido } from '@/db/schema';

const Indicadores = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 16px;
  ${({ theme }) => theme.bp.tablet} { grid-template-columns: repeat(2, minmax(0, 1fr)); }
`;

const Indicador = styled(Cartao)`
  display: flex;
  flex-direction: column;
  gap: 6px;

  .topo { display: flex; align-items: center; justify-content: space-between; color: ${({ theme }) => theme.cores.textoSuave}; font-weight: 550; font-size: 13px; }
  .icone {
    width: 32px; height: 32px; border-radius: 9px;
    display: flex; align-items: center; justify-content: center;
    background: ${({ theme }) => theme.cores.fundo}; color: ${({ theme }) => theme.cores.texto}; font-size: 16px;
  }
  .valor { font-size: 26px; font-weight: 750; letter-spacing: -0.02em; }
  .variacao { font-size: 12.5px; color: ${({ theme }) => theme.cores.textoSuave}; display: flex; align-items: center; gap: 4px; }
  .sobe { color: ${({ theme }) => theme.cores.sucesso}; font-weight: 650; display: inline-flex; align-items: center; }
  .desce { color: ${({ theme }) => theme.cores.perigo}; font-weight: 650; display: inline-flex; align-items: center; }

  ${({ theme }) => theme.bp.mobile} { padding: 14px; .valor { font-size: 20px; } }
`;

const Grade = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
  gap: 16px;
  margin-bottom: 16px;
  ${({ theme }) => theme.bp.tablet} { grid-template-columns: 1fr; }
`;

const Andamento = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  border-radius: ${({ theme }) => theme.raio};
  background: ${({ theme }) => theme.cores.escuro};
  color: #fff;
  margin-bottom: 16px;
  font-weight: 550;

  svg { color: ${({ theme }) => theme.cores.primaria}; font-size: 20px; }
  strong { font-size: 20px; }
  span:last-child { margin-left: auto; color: #AEB4BE; font-size: 13px; }
  &:hover span:last-child { color: #fff; }
`;

const Ranking = styled.ol`
  display: flex;
  flex-direction: column;
  gap: 14px;
  counter-reset: pos;

  li { display: grid; grid-template-columns: 22px 1fr auto; gap: 4px 10px; align-items: center; }
  li::before {
    counter-increment: pos;
    content: counter(pos);
    font-weight: 700;
    color: ${({ theme }) => theme.cores.textoSuave};
    grid-row: span 2;
  }
  .nome { font-weight: 600; }
  .qtd { font-weight: 650; text-align: right; }
  .trilho { grid-column: 2 / -1; height: 8px; border-radius: 999px; background: ${({ theme }) => theme.cores.fundo}; }
  .trilho div { height: 100%; border-radius: 999px; background: ${({ theme }) => theme.cores.primaria}; }
  small { color: ${({ theme }) => theme.cores.textoSuave}; font-weight: 500; margin-left: 6px; }
`;

const PERIODOS = [
  { id: 'hoje', rotulo: 'Hoje', comparacao: 'ontem' },
  { id: '7d', rotulo: '7 dias', comparacao: '7 dias anteriores' },
  { id: '30d', rotulo: '30 dias', comparacao: '30 dias anteriores' },
];

// Cor fixa por entidade: um filtro nunca "repinta" uma forma de pagamento
const COR_PAGAMENTO: Record<FormaPagamento, string> = { PIX: SERIES[0], CREDITO: SERIES[1], DEBITO: SERIES[2], DINHEIRO: SERIES[3] };
const COR_TIPO: Record<TipoPedido, string> = { DELIVERY: SERIES[0], BALCAO: SERIES[1], MESA: SERIES[2] };

function Variacao({ valor, texto }: { valor: number | null; texto: string }) {
  if (valor === null) return <div className="variacao">sem dados de comparação</div>;
  const pct = Math.round(valor * 1000) / 10;
  return (
    <div className="variacao">
      <span className={pct >= 0 ? 'sobe' : 'desce'}>
        {pct >= 0 ? <FiArrowUpRight /> : <FiArrowDownRight />}
        {Math.abs(pct).toLocaleString('pt-BR')}%
      </span>
      vs. {texto}
    </div>
  );
}

export default function DashboardPage() {
  const sessao = useSessao();
  const [periodo, setPeriodo] = useState('7d');
  const { data, isLoading } = useSWR<DashboardDTO>(`/api/dashboard?periodo=${periodo}`, { refreshInterval: 30_000 });
  const info = PERIODOS.find((p) => p.id === periodo)!;
  const maxTop = Math.max(1, ...(data?.topProdutos.map((p) => p.quantidade) ?? [1]));

  return (
    <Pagina>
      <Cabecalho titulo={`Olá, ${sessao.nome.split(' ')[0]} 👋`} subtitulo="Resumo das vendas da hamburgueria">
        <Abas>
          {PERIODOS.map((p) => (
            <Aba key={p.id} $ativa={periodo === p.id} onClick={() => setPeriodo(p.id)}>
              {p.rotulo}
            </Aba>
          ))}
        </Abas>
      </Cabecalho>

      {isLoading && !data ? (
        <Carregando />
      ) : !data ? null : (
        <>
          {data.emAndamento > 0 && (
            <Andamento href="/pedidos">
              <FiClipboard />
              <strong>{data.emAndamento}</strong> {data.emAndamento === 1 ? 'pedido em andamento' : 'pedidos em andamento'} na cozinha
              <span>Ver fila →</span>
            </Andamento>
          )}

          <Indicadores>
            <Indicador>
              <div className="topo">
                Faturamento <span className="icone"><FiDollarSign /></span>
              </div>
              <div className="valor">{brl(data.faturamento)}</div>
              <Variacao valor={data.comparativo.faturamento} texto={info.comparacao} />
            </Indicador>
            <Indicador>
              <div className="topo">
                Pedidos <span className="icone"><FiShoppingBag /></span>
              </div>
              <div className="valor">{data.pedidos.toLocaleString('pt-BR')}</div>
              <Variacao valor={data.comparativo.pedidos} texto={info.comparacao} />
            </Indicador>
            <Indicador>
              <div className="topo">
                Ticket médio <span className="icone"><FiTrendingUp /></span>
              </div>
              <div className="valor">{brl(data.ticketMedio)}</div>
              <div className="variacao">por pedido no período</div>
            </Indicador>
            <Indicador>
              <div className="topo">
                Cancelados <span className="icone"><FiXCircle /></span>
              </div>
              <div className="valor">{data.cancelados}</div>
              <div className="variacao">
                {data.pedidos + data.cancelados > 0
                  ? `${((data.cancelados / (data.pedidos + data.cancelados)) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% dos pedidos`
                  : '—'}
              </div>
            </Indicador>
          </Indicadores>

          <Grade>
            <Cartao>
              <TituloCartao>
                Faturamento por dia <small>pedidos não cancelados</small>
              </TituloCartao>
              {data.faturamento > 0 ? (
                <GraficoFaturamento dados={data.porDia} dias={data.periodo.dias} />
              ) : (
                <Vazio icone="📊" titulo="Sem vendas no período" />
              )}
            </Cartao>
            <Cartao>
              <TituloCartao>Mais vendidos</TituloCartao>
              {data.topProdutos.length === 0 ? (
                <Vazio icone="🍔" titulo="Nenhuma venda ainda" />
              ) : (
                <Ranking>
                  {data.topProdutos.map((p) => (
                    <li key={p.nome}>
                      <span className="nome">{p.nome}</span>
                      <span className="qtd">
                        {p.quantidade} un<small>{brl(p.total)}</small>
                      </span>
                      <div className="trilho">
                        <div style={{ width: `${(p.quantidade / maxTop) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </Ranking>
              )}
            </Cartao>
          </Grade>

          <Grade>
            <Cartao>
              <TituloCartao>
                Movimento por horário <small>quantidade de pedidos</small>
              </TituloCartao>
              <GraficoHorarios dados={data.porHora} />
            </Cartao>
            <Cartao style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div>
                <TituloCartao>Formas de pagamento</TituloCartao>
                <BarraSegmentada
                  partes={data.porPagamento.map((p) => ({
                    chave: p.pagamento,
                    rotulo: PAGAMENTOS[p.pagamento as FormaPagamento],
                    valor: p.total,
                    detalhe: `${p.pedidos} ped.`,
                    cor: COR_PAGAMENTO[p.pagamento as FormaPagamento],
                  }))}
                />
              </div>
              <div>
                <TituloCartao>Canais de venda</TituloCartao>
                <BarraSegmentada
                  partes={data.porTipo.map((p) => ({
                    chave: p.tipo,
                    rotulo: TIPOS[p.tipo as TipoPedido],
                    valor: p.total,
                    detalhe: `${p.pedidos} ped.`,
                    cor: COR_TIPO[p.tipo as TipoPedido],
                  }))}
                />
              </div>
            </Cartao>
          </Grade>
        </>
      )}
    </Pagina>
  );
}
