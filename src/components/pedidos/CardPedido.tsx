'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { FiArrowRight, FiClock, FiMapPin, FiPhone, FiPrinter, FiXCircle } from 'react-icons/fi';
import { Botao, BotaoIcone, Selo } from '../ui';
import { ACAO_STATUS, PAGAMENTOS, STATUS, TIPOS, proximoStatus } from '@/lib/constantes';
import { brl, dataHora, numeroPedido, tempoDecorrido } from '@/lib/formato';
import type { PedidoDTO } from '@/lib/tipos';
import type { StatusPedido } from '@/db/schema';

const Card = styled.article<{ $atrasado: boolean }>`
  background: ${({ theme }) => theme.cores.superficie};
  border: 1px solid ${({ theme, $atrasado }) => ($atrasado ? '#FCA5A5' : theme.cores.borda)};
  border-radius: ${({ theme }) => theme.raio};
  display: flex;
  flex-direction: column;
  box-shadow: ${({ theme }) => theme.sombra};

  header {
    padding: 12px 14px 10px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    border-bottom: 1px solid ${({ theme }) => theme.cores.borda};
  }
  .l1 { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .numero { font-weight: 800; font-size: 16px; letter-spacing: -0.01em; }
  .tempo {
    display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600;
    color: ${({ theme, $atrasado }) => ($atrasado ? theme.cores.perigo : theme.cores.textoSuave)};
  }
  .quem { font-weight: 600; }
  .quem small { color: ${({ theme }) => theme.cores.textoSuave}; font-weight: 500; margin-left: 4px; }

  ul { padding: 10px 14px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
  li { display: grid; grid-template-columns: 28px 1fr; gap: 2px 6px; font-size: 13.5px; }
  li b { font-weight: 800; color: ${({ theme }) => theme.cores.primariaEscura}; }
  li em { grid-column: 2; font-style: normal; font-size: 12px; color: ${({ theme }) => theme.cores.aviso}; }

  .obs {
    margin: 0 14px 10px; padding: 8px 10px; border-radius: 8px;
    background: #FFFBEB; color: #92400E; font-size: 12.5px;
  }
  .entrega {
    margin: 0 14px 10px; font-size: 12.5px; color: ${({ theme }) => theme.cores.textoSuave};
    display: flex; flex-direction: column; gap: 3px;
    span { display: flex; gap: 6px; align-items: flex-start; }
    svg { margin-top: 2px; flex-shrink: 0; }
  }

  footer {
    border-top: 1px solid ${({ theme }) => theme.cores.borda};
    padding: 10px 14px 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .valores { display: flex; justify-content: space-between; align-items: baseline; }
  .valores span { color: ${({ theme }) => theme.cores.textoSuave}; font-size: 12.5px; }
  .valores strong { font-size: 17px; }
  .acoes { display: flex; gap: 6px; }
  .acoes > button:last-child { flex: 1; }
`;

export function CardPedido({
  pedido,
  aoMudarStatus,
}: {
  pedido: PedidoDTO;
  aoMudarStatus: (status: StatusPedido) => Promise<void>;
}) {
  const [enviando, setEnviando] = useState(false);
  const st = STATUS[pedido.status];
  const proximo = proximoStatus(pedido.status, pedido.tipo);
  const ativo = !['FINALIZADO', 'CANCELADO'].includes(pedido.status);
  const minutos = (Date.now() - new Date(pedido.createdAt).getTime()) / 60_000;
  const atrasado = ativo && minutos > 40;

  const mudar = async (s: StatusPedido) => {
    setEnviando(true);
    try {
      await aoMudarStatus(s);
    } finally {
      setEnviando(false);
    }
  };

  const quem =
    pedido.tipo === 'MESA'
      ? `Mesa ${String(pedido.mesa).padStart(2, '0')}`
      : pedido.nomeCliente || (pedido.tipo === 'BALCAO' ? 'Balcão' : 'Cliente');

  return (
    <Card $atrasado={atrasado}>
      <header>
        <div className="l1">
          <span className="numero">{numeroPedido(pedido.id)}</span>
          <Selo $cor={st.cor} $fundo={st.fundo}>
            {st.label}
          </Selo>
        </div>
        <div className="l1">
          <span className="quem">
            {quem}
            {pedido.tipo === 'MESA' && pedido.nomeCliente && <small>{pedido.nomeCliente}</small>}
          </span>
          <span className="tempo" title={dataHora(pedido.createdAt)}>
            <FiClock /> {ativo ? tempoDecorrido(pedido.createdAt) : dataHora(pedido.createdAt)}
          </span>
        </div>
        <div>
          <Selo>{TIPOS[pedido.tipo]}</Selo>
        </div>
      </header>

      <ul>
        {pedido.itens.map((i) => (
          <li key={i.id}>
            <b>{i.quantidade}×</b>
            <span>{i.nome}</span>
            {i.observacao && <em>⚑ {i.observacao}</em>}
          </li>
        ))}
      </ul>

      {pedido.observacao && <div className="obs">{pedido.observacao}</div>}

      {pedido.tipo === 'DELIVERY' && pedido.cliente && (
        <div className="entrega">
          <span>
            <FiMapPin />
            {pedido.cliente.endereco}
            {pedido.cliente.bairro && ` — ${pedido.cliente.bairro}`}
          </span>
          <span>
            <FiPhone />
            {pedido.cliente.telefone}
          </span>
        </div>
      )}

      <footer>
        <div className="valores">
          <span>
            {PAGAMENTOS[pedido.pagamento]}
            {pedido.trocoPara ? ` · troco p/ ${brl(pedido.trocoPara)}` : ''}
          </span>
          <strong>{brl(pedido.total)}</strong>
        </div>
        <div className="acoes">
          <BotaoIcone
            onClick={() => window.open(`/comanda/${pedido.id}`, '_blank', 'noopener')}
            title="Imprimir comanda"
            aria-label="Imprimir comanda"
          >
            <FiPrinter />
          </BotaoIcone>
          {ativo && (
            <BotaoIcone
              onClick={() => confirm(`Cancelar o pedido ${numeroPedido(pedido.id)}?`) && mudar('CANCELADO')}
              title="Cancelar pedido"
              aria-label="Cancelar pedido"
              disabled={enviando}
            >
              <FiXCircle />
            </BotaoIcone>
          )}
          {proximo && (
            <Botao $tamanho="p" onClick={() => mudar(proximo)} disabled={enviando}>
              {ACAO_STATUS[proximo]} <FiArrowRight />
            </Botao>
          )}
        </div>
      </footer>
    </Card>
  );
}
