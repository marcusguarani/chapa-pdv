'use client';

import React, { useState } from 'react';
import styled from 'styled-components';
import useSWR from 'swr';
import { shallowEqual } from 'react-redux';
import { FiMinus, FiPlus, FiTrash2, FiShoppingBag, FiX, FiEdit3 } from 'react-icons/fi';
import { AreaTexto, Botao, BotaoIcone, Campo, Entrada, Grade, Selecao } from '../ui';
import { useToast } from '../Toast';
import { EntradaMoeda } from '../EntradaMoeda';
import { filtrarNome, moedaParaNumero, numeroParaMoeda } from '@/lib/mascaras';
import { carrinho, selecionarTotais, useAppDispatch, useAppSelector } from '@/store/carrinho';
import { PAGAMENTOS, TAXA_ENTREGA_PADRAO, TIPOS, TOTAL_MESAS } from '@/lib/constantes';
import { brl } from '@/lib/formato';
import { api } from '@/lib/fetcher';
import type { ClienteDTO } from '@/lib/tipos';
import type { FormaPagamento, Pedido, TipoPedido } from '@/db/schema';

const Painel = styled.aside<{ $aberto: boolean }>`
  background: ${({ theme }) => theme.cores.superficie};
  border-left: 1px solid ${({ theme }) => theme.cores.borda};
  display: flex;
  flex-direction: column;
  height: calc(100vh - var(--faixa, 0px));
  position: sticky;
  top: 0;

  ${({ theme }) => theme.bp.tablet} {
    position: fixed;
    inset: auto 0 0 0;
    height: 88vh;
    border-left: 0;
    border-radius: 18px 18px 0 0;
    box-shadow: ${({ theme }) => theme.sombraG};
    z-index: 60;
    transform: translateY(${({ $aberto }) => ($aberto ? '0' : '105%')});
    transition: transform 0.25s ease;
  }
`;

const Topo = styled.div`
  padding: 18px 20px 14px;
  border-bottom: 1px solid ${({ theme }) => theme.cores.borda};

  .linha { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
  h2 { font-size: 17px; font-weight: 700; }
  .fechar { display: none; }
  ${({ theme }) => theme.bp.tablet} { .fechar { display: inline-flex; } }
`;

const Segmentos = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  background: ${({ theme }) => theme.cores.fundo};
  border-radius: 10px;
  padding: 4px;
  gap: 4px;
`;

const Segmento = styled.button<{ $ativo: boolean }>`
  height: 34px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 13px;
  color: ${({ $ativo, theme }) => ($ativo ? theme.cores.texto : theme.cores.textoSuave)};
  background: ${({ $ativo, theme }) => ($ativo ? theme.cores.superficie : 'transparent')};
  box-shadow: ${({ $ativo, theme }) => ($ativo ? theme.sombra : 'none')};
`;

const Rolagem = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Secao = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  h3 { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: ${({ theme }) => theme.cores.textoSuave}; }
`;

const Item = styled.li`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 4px 10px;
  padding: 10px 0;
  border-bottom: 1px dashed ${({ theme }) => theme.cores.borda};

  .nome { font-weight: 600; }
  .unit { color: ${({ theme }) => theme.cores.textoSuave}; font-size: 12px; }
  .total { font-weight: 700; text-align: right; }
  .obs { grid-column: 1 / -1; }
  .obs input { height: 32px; font-size: 13px; }
  .obs-texto { grid-column: 1 / -1; font-size: 12px; color: ${({ theme }) => theme.cores.aviso}; }
  .acoes { display: flex; align-items: center; gap: 6px; justify-content: flex-end; }
  .qtd { min-width: 22px; text-align: center; font-weight: 700; }
`;

const Contador = styled.button`
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.cores.borda};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  &:hover { background: ${({ theme }) => theme.cores.fundo}; }
`;

const Pagamentos = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
`;

const OpcaoPagamento = styled.button<{ $ativo: boolean }>`
  height: 40px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 13px;
  border: 1.5px solid ${({ $ativo, theme }) => ($ativo ? theme.cores.primaria : theme.cores.borda)};
  background: ${({ $ativo, theme }) => ($ativo ? theme.cores.primariaClara : theme.cores.superficie)};
  color: ${({ $ativo, theme }) => ($ativo ? theme.cores.primariaEscura : theme.cores.texto)};
`;

const Rodape = styled.div`
  border-top: 1px solid ${({ theme }) => theme.cores.borda};
  padding: 14px 20px 18px;
  background: #fcfcfd;

  .linha { display: flex; justify-content: space-between; color: ${({ theme }) => theme.cores.textoSuave}; margin-bottom: 4px; }
  .total { display: flex; justify-content: space-between; align-items: baseline; margin: 8px 0 12px; }
  .total span { font-weight: 600; }
  .total strong { font-size: 26px; letter-spacing: -0.02em; }
  .botoes { display: grid; grid-template-columns: auto 1fr; gap: 8px; }
`;

const Sugestoes = styled.ul`
  border: 1px solid ${({ theme }) => theme.cores.borda};
  border-radius: 8px;
  overflow: hidden;
  margin-top: -4px;
  li button {
    width: 100%;
    text-align: left;
    padding: 8px 12px;
    display: flex;
    justify-content: space-between;
    gap: 8px;
    &:hover { background: ${({ theme }) => theme.cores.fundo}; }
    span { color: ${({ theme }) => theme.cores.textoSuave}; font-size: 12px; }
  }
`;

const VazioCarrinho = styled.div`
  text-align: center;
  color: ${({ theme }) => theme.cores.textoSuave};
  padding: 28px 8px;
  svg { font-size: 34px; color: ${({ theme }) => theme.cores.borda}; margin-bottom: 6px; }
  strong { display: block; color: ${({ theme }) => theme.cores.texto}; }
`;

export function mascaraTelefone(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

const clienteVazio = { nome: '', telefone: '', endereco: '', bairro: '', referencia: '' };

export function PainelPedido({
  aberto,
  aoFechar,
  aoCriar,
}: {
  aberto: boolean;
  aoFechar: () => void;
  aoCriar: (pedido: Pedido) => void;
}) {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const itens = useAppSelector((s) => s.carrinho.itens);
  const { subtotal, quantidade } = useAppSelector(selecionarTotais, shallowEqual);

  const [tipo, setTipo] = useState<TipoPedido>('BALCAO');
  const [mesa, setMesa] = useState('');
  const [nomeCliente, setNomeCliente] = useState('');
  const [cliente, setCliente] = useState(clienteVazio);
  const [mostrarSugestoes, setMostrarSugestoes] = useState(false);
  const [taxaEntrega, setTaxaEntrega] = useState(numeroParaMoeda(TAXA_ENTREGA_PADRAO));
  const [desconto, setDesconto] = useState('');
  const [pagamento, setPagamento] = useState<FormaPagamento>('PIX');
  const [trocoPara, setTrocoPara] = useState('');
  const [observacao, setObservacao] = useState('');
  const [editandoObs, setEditandoObs] = useState<number | null>(null);
  const [enviando, setEnviando] = useState(false);

  const digitosTel = cliente.telefone.replace(/\D/g, '');
  const { data: sugestoes } = useSWR<ClienteDTO[]>(
    tipo === 'DELIVERY' && digitosTel.length >= 4 && mostrarSugestoes ? `/api/clientes?busca=${digitosTel}` : null,
  );

  const valorTaxa = tipo === 'DELIVERY' ? moedaParaNumero(taxaEntrega) : 0;
  const valorDesconto = Math.min(moedaParaNumero(desconto), subtotal);
  const total = Math.max(0, subtotal + valorTaxa - valorDesconto);
  const valorTroco = moedaParaNumero(trocoPara);

  const limparTudo = () => {
    dispatch(carrinho.limpar());
    setMesa('');
    setNomeCliente('');
    setCliente(clienteVazio);
    setDesconto('');
    setTrocoPara('');
    setObservacao('');
    setPagamento('PIX');
  };

  const escolherCliente = (c: ClienteDTO) => {
    setCliente({
      nome: c.nome,
      telefone: c.telefone,
      endereco: c.endereco ?? '',
      bairro: c.bairro ?? '',
      referencia: c.referencia ?? '',
    });
    setMostrarSugestoes(false);
  };

  const finalizar = async () => {
    if (tipo === 'MESA' && !mesa) return toast.erro('Selecione a mesa');
    if (tipo === 'DELIVERY' && (cliente.nome.trim().length < 2 || digitosTel.length < 10 || !cliente.endereco.trim())) {
      return toast.erro('Preencha nome, telefone e endereço da entrega');
    }
    if (pagamento === 'DINHEIRO' && valorTroco && valorTroco < total) {
      return toast.erro('O valor para troco é menor que o total');
    }

    setEnviando(true);
    try {
      const pedido = await api<Pedido>('/api/pedidos', {
        method: 'POST',
        json: {
          tipo,
          pagamento,
          mesa: tipo === 'MESA' ? Number(mesa) : null,
          nomeCliente: tipo !== 'DELIVERY' ? nomeCliente.trim() || null : null,
          cliente: tipo === 'DELIVERY' ? { ...cliente, nome: cliente.nome.trim() } : null,
          taxaEntrega: valorTaxa,
          desconto: valorDesconto,
          trocoPara: pagamento === 'DINHEIRO' && valorTroco ? valorTroco : null,
          observacao: observacao || null,
          itens: itens.map((i) => ({ produtoId: i.produtoId, quantidade: i.quantidade, observacao: i.observacao || null })),
        },
      });
      limparTudo();
      aoCriar(pedido);
    } catch (e) {
      toast.erro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Painel $aberto={aberto} aria-label="Pedido atual">
      <Topo>
        <div className="linha">
          <h2>Pedido atual</h2>
          <BotaoIcone className="fechar" onClick={aoFechar} aria-label="Fechar pedido">
            <FiX />
          </BotaoIcone>
        </div>
        <Segmentos role="tablist">
          {(Object.keys(TIPOS) as TipoPedido[]).map((t) => (
            <Segmento key={t} $ativo={tipo === t} onClick={() => setTipo(t)} role="tab" aria-selected={tipo === t}>
              {TIPOS[t]}
            </Segmento>
          ))}
        </Segmentos>
      </Topo>

      <Rolagem>
        {tipo === 'BALCAO' && (
          <Campo rotulo="Nome do cliente (opcional)">
            <Entrada value={nomeCliente} onChange={(e) => setNomeCliente(filtrarNome(e.target.value))} maxLength={120} placeholder="Para chamar no balcão" />
          </Campo>
        )}

        {tipo === 'MESA' && (
          <Grade>
            <Campo rotulo="Mesa">
              <Selecao value={mesa} onChange={(e) => setMesa(e.target.value)}>
                <option value="">Selecione</option>
                {Array.from({ length: TOTAL_MESAS }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    Mesa {String(i + 1).padStart(2, '0')}
                  </option>
                ))}
              </Selecao>
            </Campo>
            <Campo rotulo="Cliente (opcional)">
              <Entrada value={nomeCliente} onChange={(e) => setNomeCliente(filtrarNome(e.target.value))} maxLength={120} placeholder="Nome" />
            </Campo>
          </Grade>
        )}

        {tipo === 'DELIVERY' && (
          <Secao>
            <h3>Entrega</h3>
            <Campo rotulo="Telefone" dica="Digite o telefone para buscar clientes já cadastrados">
              <Entrada
                inputMode="tel"
                value={cliente.telefone}
                placeholder="(12) 99999-9999"
                onChange={(e) => {
                  setCliente({ ...cliente, telefone: mascaraTelefone(e.target.value) });
                  setMostrarSugestoes(true);
                }}
              />
            </Campo>
            {mostrarSugestoes && !!sugestoes?.length && (
              <Sugestoes>
                {sugestoes.map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => escolherCliente(c)}>
                      <strong>{c.nome}</strong>
                      <span>{c.telefone}</span>
                    </button>
                  </li>
                ))}
              </Sugestoes>
            )}
            <Campo rotulo="Nome">
              <Entrada value={cliente.nome} onChange={(e) => setCliente({ ...cliente, nome: filtrarNome(e.target.value) })}
                maxLength={120} />
            </Campo>
            <Campo rotulo="Endereço">
              <Entrada
                value={cliente.endereco}
                placeholder="Rua, número, complemento"
                onChange={(e) => setCliente({ ...cliente, endereco: e.target.value })}
              />
            </Campo>
            <Grade>
              <Campo rotulo="Bairro">
                <Entrada value={cliente.bairro} onChange={(e) => setCliente({ ...cliente, bairro: e.target.value })} />
              </Campo>
              <Campo rotulo="Taxa de entrega">
                <EntradaMoeda value={taxaEntrega} onChange={setTaxaEntrega} />
              </Campo>
            </Grade>
            <Campo rotulo="Referência">
              <Entrada
                value={cliente.referencia}
                placeholder="Ponto de referência"
                onChange={(e) => setCliente({ ...cliente, referencia: e.target.value })}
              />
            </Campo>
          </Secao>
        )}

        <Secao>
          <h3>Itens ({quantidade})</h3>
          {itens.length === 0 ? (
            <VazioCarrinho>
              <FiShoppingBag />
              <strong>Nenhum item ainda</strong>
              Toque nos produtos para adicionar
            </VazioCarrinho>
          ) : (
            <ul>
              {itens.map((i) => (
                <Item key={i.produtoId}>
                  <div>
                    <div className="nome">{i.nome}</div>
                    <div className="unit">{brl(i.preco)} cada</div>
                  </div>
                  <div className="total">{brl(i.preco * i.quantidade)}</div>
                  {editandoObs === i.produtoId ? (
                    <div className="obs">
                      <Entrada
                        autoFocus
                        defaultValue={i.observacao}
                        placeholder="Ex.: sem cebola, ponto da carne…"
                        onBlur={(e) => {
                          dispatch(carrinho.observar({ produtoId: i.produtoId, observacao: e.target.value.trim() }));
                          setEditandoObs(null);
                        }}
                        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                      />
                    </div>
                  ) : (
                    i.observacao && <div className="obs-texto">⚑ {i.observacao}</div>
                  )}
                  <div style={{ gridColumn: '1 / -1' }} className="acoes">
                    <BotaoIcone onClick={() => setEditandoObs(i.produtoId)} title="Observação do item" aria-label="Observação">
                      <FiEdit3 />
                    </BotaoIcone>
                    <BotaoIcone onClick={() => dispatch(carrinho.remover(i.produtoId))} title="Remover" aria-label="Remover">
                      <FiTrash2 />
                    </BotaoIcone>
                    <span style={{ flex: 1 }} />
                    <Contador onClick={() => dispatch(carrinho.diminuir(i.produtoId))} aria-label="Diminuir">
                      <FiMinus />
                    </Contador>
                    <span className="qtd">{i.quantidade}</span>
                    <Contador
                      onClick={() => dispatch(carrinho.adicionar({ produtoId: i.produtoId, nome: i.nome, preco: i.preco }))}
                      aria-label="Aumentar"
                    >
                      <FiPlus />
                    </Contador>
                  </div>
                </Item>
              ))}
            </ul>
          )}
        </Secao>

        {itens.length > 0 && (
          <>
            <Secao>
              <h3>Pagamento</h3>
              <Pagamentos>
                {(Object.keys(PAGAMENTOS) as FormaPagamento[]).map((p) => (
                  <OpcaoPagamento key={p} $ativo={pagamento === p} onClick={() => setPagamento(p)}>
                    {PAGAMENTOS[p]}
                  </OpcaoPagamento>
                ))}
              </Pagamentos>
              <Grade>
                <Campo rotulo="Desconto">
                  <EntradaMoeda value={desconto} onChange={setDesconto} />
                </Campo>
                {pagamento === 'DINHEIRO' && (
                  <Campo
                    rotulo="Troco para"
                    dica={valorTroco >= total && valorTroco ? `Levar ${brl(valorTroco - total)}` : undefined}
                  >
                    <EntradaMoeda value={trocoPara} onChange={setTrocoPara} />
                  </Campo>
                )}
              </Grade>
            </Secao>

            <Campo rotulo="Observações do pedido">
              <AreaTexto value={observacao} onChange={(e) => setObservacao(e.target.value)} placeholder="Ex.: mandar sachês extras" />
            </Campo>
          </>
        )}
      </Rolagem>

      <Rodape>
        <div className="linha">
          <span>Subtotal</span>
          <span>{brl(subtotal)}</span>
        </div>
        {tipo === 'DELIVERY' && (
          <div className="linha">
            <span>Entrega</span>
            <span>{brl(valorTaxa)}</span>
          </div>
        )}
        {valorDesconto > 0 && (
          <div className="linha">
            <span>Desconto</span>
            <span>− {brl(valorDesconto)}</span>
          </div>
        )}
        <div className="total">
          <span>Total</span>
          <strong>{brl(total)}</strong>
        </div>
        <div className="botoes">
          <Botao $variante="perigo" $tamanho="g" onClick={limparTudo} disabled={!itens.length || enviando} title="Cancelar pedido">
            <FiTrash2 />
          </Botao>
          <Botao $variante="sucesso" $tamanho="g" onClick={finalizar} disabled={!itens.length || enviando}>
            {enviando ? 'Enviando…' : `Finalizar pedido`}
          </Botao>
        </div>
      </Rodape>
    </Painel>
  );
}
