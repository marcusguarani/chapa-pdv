'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import useSWR from 'swr';
import { shallowEqual } from 'react-redux';
import { FiSearch, FiPrinter, FiCheckCircle, FiShoppingBag } from 'react-icons/fi';
import { Aba, Abas, Botao, Carregando, Entrada, Modal, Vazio } from '@/components/ui';
import { CardProduto } from '@/components/caixa/CardProduto';
import { PainelPedido } from '@/components/caixa/PainelPedido';
import { carrinho, selecionarTotais, useAppDispatch, useAppSelector } from '@/store/carrinho';
import { brl, numeroPedido } from '@/lib/formato';
import type { CategoriaDTO, ProdutoDTO } from '@/lib/tipos';
import type { Pedido } from '@/db/schema';

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 400px;
  min-height: calc(100vh - var(--faixa, 0px));
  ${({ theme }) => theme.bp.tablet} { grid-template-columns: 1fr; }
`;

const Catalogo = styled.div`
  padding: 24px 28px 40px;
  min-width: 0;
  ${({ theme }) => theme.bp.tablet} { padding-bottom: 110px; }
  ${({ theme }) => theme.bp.mobile} { padding: 16px 12px 150px; }

  .topo { display: flex; gap: 12px; align-items: center; margin-bottom: 16px; }
  h1 { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; flex: 1; }
  .busca { position: relative; width: 320px; max-width: 100%; }
  .busca svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: ${({ theme }) => theme.cores.textoClaro}; }
  .busca input { padding-left: 36px; }
  .busca kbd {
    position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
    font: 600 11px ui-monospace, monospace; color: ${({ theme }) => theme.cores.textoClaro};
    border: 1px solid ${({ theme }) => theme.cores.borda}; border-radius: 4px; padding: 1px 5px;
  }

  ${({ theme }) => theme.bp.mobile} {
    .topo { flex-direction: column; align-items: stretch; }
    .busca { width: 100%; }
    .busca kbd { display: none; }
  }
`;

const GradeProdutos = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(176px, 1fr));
  gap: 14px;
  margin-top: 18px;
  ${({ theme }) => theme.bp.mobile} { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
`;

const BarraCarrinho = styled.button`
  display: none;
  ${({ theme }) => theme.bp.tablet} {
    display: flex;
    position: fixed;
    left: 16px;
    right: 16px;
    bottom: 16px;
    z-index: 50;
    height: 56px;
    padding: 0 18px;
    align-items: center;
    justify-content: space-between;
    border-radius: 14px;
    background: ${({ theme }) => theme.cores.escuro};
    color: #fff;
    font-weight: 600;
    box-shadow: ${({ theme }) => theme.sombraG};
    span { display: flex; align-items: center; gap: 8px; }
    strong { font-size: 17px; }
  }
  ${({ theme }) => theme.bp.mobile} { bottom: 76px; }
`;

const VeuMobile = styled.div<{ $ativo: boolean }>`
  display: none;
  ${({ theme }) => theme.bp.tablet} {
    display: ${({ $ativo }) => ($ativo ? 'block' : 'none')};
    position: fixed;
    inset: 0;
    background: rgba(17, 19, 23, 0.45);
    z-index: 55;
  }
`;

const Sucesso = styled.div`
  text-align: center;
  svg { font-size: 48px; color: ${({ theme }) => theme.cores.sucesso}; }
  h4 { font-size: 22px; margin: 8px 0 4px; }
  p { color: ${({ theme }) => theme.cores.textoSuave}; }
`;

export default function CaixaPage() {
  const dispatch = useAppDispatch();
  const itens = useAppSelector((s) => s.carrinho.itens);
  const { quantidade, subtotal } = useAppSelector(selecionarTotais, shallowEqual);
  const [categoria, setCategoria] = useState<number | null>(null);
  const [busca, setBusca] = useState('');
  const [painelAberto, setPainelAberto] = useState(false);
  const [criado, setCriado] = useState<Pedido | null>(null);
  const buscaRef = useRef<HTMLInputElement>(null);

  const { data: categorias } = useSWR<CategoriaDTO[]>('/api/categorias');
  const { data: produtos, isLoading } = useSWR<ProdutoDTO[]>('/api/produtos?ativos=1');

  // Atalho: "/" foca a busca
  useEffect(() => {
    const atalho = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(alvo.tagName)) {
        e.preventDefault();
        buscaRef.current?.focus();
      }
    };
    window.addEventListener('keydown', atalho);
    return () => window.removeEventListener('keydown', atalho);
  }, []);

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return (produtos ?? []).filter(
      (p) =>
        (!categoria || p.categoriaId === categoria) &&
        (!termo || p.nome.toLowerCase().includes(termo) || p.descricao.toLowerCase().includes(termo)),
    );
  }, [produtos, categoria, busca]);

  const qtdNoCarrinho = useMemo(() => new Map(itens.map((i) => [i.produtoId, i.quantidade])), [itens]);
  const categoriasAtivas = (categorias ?? []).filter((c) => c.ativo);

  return (
    <Layout>
      <Catalogo>
        <div className="topo">
          <h1>Caixa</h1>
          <div className="busca">
            <FiSearch />
            <Entrada ref={buscaRef} value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar produto…" />
            <kbd>/</kbd>
          </div>
        </div>

        <Abas>
          <Aba $ativa={categoria === null} onClick={() => setCategoria(null)}>
            Todos
          </Aba>
          {categoriasAtivas.map((c) => (
            <Aba key={c.id} $ativa={categoria === c.id} onClick={() => setCategoria(c.id)}>
              <span aria-hidden>{c.icone}</span> {c.nome}
            </Aba>
          ))}
        </Abas>

        {isLoading ? (
          <Carregando />
        ) : visiveis.length === 0 ? (
          <Vazio icone="🔎" titulo="Nenhum produto encontrado" texto="Tente outra busca ou categoria." />
        ) : (
          <GradeProdutos>
            {visiveis.map((p) => (
              <CardProduto
                key={p.id}
                produto={p}
                quantidade={qtdNoCarrinho.get(p.id) ?? 0}
                aoAdicionar={() => dispatch(carrinho.adicionar({ produtoId: p.id, nome: p.nome, preco: p.preco }))}
              />
            ))}
          </GradeProdutos>
        )}
      </Catalogo>

      <VeuMobile $ativo={painelAberto} onClick={() => setPainelAberto(false)} />
      <PainelPedido
        aberto={painelAberto}
        aoFechar={() => setPainelAberto(false)}
        aoCriar={(p) => {
          setPainelAberto(false);
          setCriado(p);
        }}
      />

      {quantidade > 0 && !painelAberto && (
        <BarraCarrinho onClick={() => setPainelAberto(true)}>
          <span>
            <FiShoppingBag /> Ver pedido · {quantidade} {quantidade === 1 ? 'item' : 'itens'}
          </span>
          <strong>{brl(subtotal)}</strong>
        </BarraCarrinho>
      )}

      <Modal
        aberto={!!criado}
        titulo="Pedido enviado"
        aoFechar={() => setCriado(null)}
        largura={420}
        rodape={
          <>
            <Botao
              $variante="secundario"
              onClick={() => criado && window.open(`/comanda/${criado.id}`, '_blank', 'noopener')}
            >
              <FiPrinter /> Imprimir comanda
            </Botao>
            <Botao onClick={() => setCriado(null)} autoFocus>
              Novo pedido
            </Botao>
          </>
        }
      >
        {criado && (
          <Sucesso>
            <FiCheckCircle />
            <h4>Pedido {numeroPedido(criado.id)}</h4>
            <p>Total de {brl(criado.total)} — já está na fila da cozinha.</p>
          </Sucesso>
        )}
      </Modal>
    </Layout>
  );
}
