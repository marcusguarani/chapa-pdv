'use client';

import { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import useSWR from 'swr';
import { FiEdit2, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi';
import {
  Aba,
  Abas,
  Botao,
  BotaoIcone,
  Cabecalho,
  Carregando,
  Cartao,
  Entrada,
  Interruptor,
  Pagina,
  Selecao,
  Selo,
  Tabela,
  Vazio,
} from '@/components/ui';
import { ImagemProduto } from '@/components/ImagemProduto';
import { Paginacao } from '@/components/Paginacao';
import { FormProduto, ProdutoEnvio } from '@/components/produtos/FormProduto';
import { FormCategoria } from '@/components/produtos/FormCategoria';
import { useSessao } from '@/components/Shell';
import { useToast } from '@/components/Toast';
import { api } from '@/lib/fetcher';
import { brl } from '@/lib/formato';
import type { CategoriaDTO, ProdutoDTO } from '@/lib/tipos';

const Filtros = styled.div`
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
  flex-wrap: wrap;
  .busca { position: relative; flex: 1; min-width: 220px; max-width: 360px; }
  .busca svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: ${({ theme }) => theme.cores.textoClaro}; }
  .busca input { padding-left: 36px; }
  select { width: 200px; }
  ${({ theme }) => theme.bp.mobile} { select { width: 100%; } .busca { max-width: none; } }
`;

const Rolavel = styled.div`
  overflow-x: auto;
  table { min-width: 720px; }
`;

const Produto = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  .img { width: 48px; border-radius: 8px; overflow: hidden; flex-shrink: 0; }
  strong { display: block; }
  span { color: ${({ theme }) => theme.cores.textoSuave}; font-size: 12.5px; display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; max-width: 340px; }
`;

const Inativo = styled.tr`
  td { opacity: 0.55; }
  td:last-child, td:nth-last-child(2), td:nth-last-child(3) { opacity: 1; }
`;

export default function ProdutosPage() {
  const sessao = useSessao();
  const toast = useToast();
  const podeEditar = sessao.role !== 'OPERADOR';
  const podeExcluir = sessao.role === 'ADMIN';

  const [aba, setAba] = useState<'produtos' | 'categorias'>('produtos');
  const [busca, setBusca] = useState('');
  const [filtroCat, setFiltroCat] = useState('');
  const [editProduto, setEditProduto] = useState<ProdutoDTO | null | undefined>(undefined);
  const [editCategoria, setEditCategoria] = useState<CategoriaDTO | null | undefined>(undefined);
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(10);

  const { data: produtos, isLoading, mutate } = useSWR<ProdutoDTO[]>('/api/produtos');
  const { data: categorias, mutate: mutarCategorias } = useSWR<CategoriaDTO[]>('/api/categorias');

  const visiveis = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return (produtos ?? []).filter(
      (p) => (!filtroCat || p.categoriaId === Number(filtroCat)) && (!t || p.nome.toLowerCase().includes(t)),
    );
  }, [produtos, busca, filtroCat]);

  // Volta para a 1ª página ao filtrar; e não deixa ficar numa página que sumiu
  useEffect(() => setPagina(1), [busca, filtroCat, porPagina]);
  const totalPaginas = Math.max(1, Math.ceil(visiveis.length / porPagina));
  useEffect(() => {
    if (pagina > totalPaginas) setPagina(totalPaginas);
  }, [pagina, totalPaginas]);

  const daPagina = visiveis.slice((pagina - 1) * porPagina, pagina * porPagina);

  const salvarProduto = async (dados: ProdutoEnvio) => {
    try {
      if (editProduto) await api(`/api/produtos/${editProduto.id}`, { method: 'PATCH', json: dados });
      else await api('/api/produtos', { method: 'POST', json: dados });
      toast.sucesso(editProduto ? 'Produto atualizado' : 'Produto criado');
      setEditProduto(undefined);
      mutate();
      mutarCategorias();
    } catch (e) {
      toast.erro((e as Error).message);
    }
  };

  const alternar = async (p: ProdutoDTO, campo: 'ativo' | 'destaque') => {
    const valor = !p[campo];
    mutate((lista) => lista?.map((x) => (x.id === p.id ? { ...x, [campo]: valor } : x)), { revalidate: false });
    try {
      await api(`/api/produtos/${p.id}`, { method: 'PATCH', json: { [campo]: valor } });
    } catch (e) {
      toast.erro((e as Error).message);
      mutate();
    }
  };

  const excluirProduto = async (p: ProdutoDTO) => {
    if (!confirm(`Excluir "${p.nome}"?`)) return;
    try {
      const r = await api<{ desativado?: boolean } | null>(`/api/produtos/${p.id}`, { method: 'DELETE' });
      toast.sucesso(r?.desativado ? 'Produto já vendido: foi desativado para manter o histórico' : 'Produto excluído');
      mutate();
      mutarCategorias();
    } catch (e) {
      toast.erro((e as Error).message);
    }
  };

  const salvarCategoria = async (dados: { nome: string; icone: string; ordem: number }) => {
    try {
      if (editCategoria) await api(`/api/categorias/${editCategoria.id}`, { method: 'PATCH', json: dados });
      else await api('/api/categorias', { method: 'POST', json: dados });
      toast.sucesso(editCategoria ? 'Categoria atualizada' : 'Categoria criada');
      setEditCategoria(undefined);
      mutarCategorias();
      mutate();
    } catch (e) {
      toast.erro((e as Error).message);
    }
  };

  const alternarCategoria = async (c: CategoriaDTO) => {
    try {
      await api(`/api/categorias/${c.id}`, { method: 'PATCH', json: { ativo: !c.ativo } });
      mutarCategorias();
    } catch (e) {
      toast.erro((e as Error).message);
    }
  };

  const excluirCategoria = async (c: CategoriaDTO) => {
    if (!confirm(`Excluir a categoria "${c.nome}"?`)) return;
    try {
      await api(`/api/categorias/${c.id}`, { method: 'DELETE' });
      toast.sucesso('Categoria excluída');
      mutarCategorias();
    } catch (e) {
      toast.erro((e as Error).message);
    }
  };

  return (
    <Pagina>
      <Cabecalho titulo="Produtos" subtitulo="Cardápio e categorias exibidos no caixa">
        {podeEditar &&
          (aba === 'produtos' ? (
            <Botao onClick={() => setEditProduto(null)}>
              <FiPlus /> Novo produto
            </Botao>
          ) : (
            <Botao onClick={() => setEditCategoria(null)}>
              <FiPlus /> Nova categoria
            </Botao>
          ))}
      </Cabecalho>

      <Abas style={{ marginBottom: 16 }}>
        <Aba $ativa={aba === 'produtos'} onClick={() => setAba('produtos')}>
          Produtos <em>{produtos?.length ?? 0}</em>
        </Aba>
        <Aba $ativa={aba === 'categorias'} onClick={() => setAba('categorias')}>
          Categorias <em>{categorias?.length ?? 0}</em>
        </Aba>
      </Abas>

      {aba === 'produtos' ? (
        <>
          <Filtros>
            <div className="busca">
              <FiSearch />
              <Entrada placeholder="Buscar pelo nome" value={busca} onChange={(e) => setBusca(e.target.value)} />
            </div>
            <Selecao value={filtroCat} onChange={(e) => setFiltroCat(e.target.value)} aria-label="Filtrar por categoria">
              <option value="">Todas as categorias</option>
              {categorias?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icone} {c.nome}
                </option>
              ))}
            </Selecao>
          </Filtros>

          <Cartao $padding={0}>
            {isLoading ? (
              <Carregando />
            ) : visiveis.length === 0 ? (
              <Vazio icone="📦" titulo="Nenhum produto" texto="Cadastre o primeiro produto do cardápio." />
            ) : (
              <Rolavel>
                <Tabela>
                  <thead>
                    <tr>
                      <th>Produto</th>
                      <th>Categoria</th>
                      <th>Preço</th>
                      <th>Destaque</th>
                      <th>Disponível</th>
                      <th style={{ width: 90 }} />
                    </tr>
                  </thead>
                  <tbody>
                    {daPagina.map((p) => {
                      const Linha = p.ativo ? 'tr' : Inativo;
                      return (
                        <Linha key={p.id}>
                          <td>
                            <Produto>
                              <div className="img">
                                <ImagemProduto url={p.imagemUrl} icone={p.categoria?.icone} semente={p.id} altura={48} />
                              </div>
                              <div>
                                <strong>{p.nome}</strong>
                                <span>{p.descricao}</span>
                              </div>
                            </Produto>
                          </td>
                          <td>
                            <Selo>
                              {p.categoria?.icone} {p.categoria?.nome}
                            </Selo>
                          </td>
                          <td style={{ fontWeight: 650 }}>{brl(p.preco)}</td>
                          <td>
                            <Interruptor
                              checked={p.destaque}
                              disabled={!podeEditar}
                              onChange={() => alternar(p, 'destaque')}
                              aria-label="Destaque"
                            />
                          </td>
                          <td>
                            <Interruptor
                              checked={p.ativo}
                              disabled={!podeEditar}
                              onChange={() => alternar(p, 'ativo')}
                              aria-label="Disponível"
                            />
                          </td>
                          <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                            {podeEditar && (
                              <BotaoIcone onClick={() => setEditProduto(p)} title="Editar" aria-label="Editar">
                                <FiEdit2 />
                              </BotaoIcone>
                            )}
                            {podeExcluir && (
                              <BotaoIcone onClick={() => excluirProduto(p)} title="Excluir" aria-label="Excluir">
                                <FiTrash2 />
                              </BotaoIcone>
                            )}
                          </td>
                        </Linha>
                      );
                    })}
                  </tbody>
                </Tabela>
              </Rolavel>
            )}
            {visiveis.length > 0 && (
              <Paginacao
                pagina={pagina}
                porPagina={porPagina}
                total={visiveis.length}
                aoMudarPagina={setPagina}
                aoMudarPorPagina={setPorPagina}
              />
            )}
          </Cartao>
        </>
      ) : (
        <Cartao $padding={0}>
          {!categorias ? (
            <Carregando />
          ) : (
            <Rolavel>
              <Tabela>
                <thead>
                  <tr>
                    <th style={{ width: 70 }}>Ordem</th>
                    <th>Categoria</th>
                    <th>Produtos</th>
                    <th>Visível no caixa</th>
                    <th style={{ width: 90 }} />
                  </tr>
                </thead>
                <tbody>
                  {categorias.map((c) => (
                    <tr key={c.id}>
                      <td>{c.ordem}</td>
                      <td>
                        <strong style={{ fontSize: 15 }}>
                          <span style={{ marginRight: 8 }}>{c.icone}</span>
                          {c.nome}
                        </strong>
                      </td>
                      <td>{c.totalProdutos}</td>
                      <td>
                        <Interruptor
                          checked={c.ativo}
                          disabled={!podeEditar}
                          onChange={() => alternarCategoria(c)}
                          aria-label="Visível no caixa"
                        />
                      </td>
                      <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                        {podeEditar && (
                          <BotaoIcone onClick={() => setEditCategoria(c)} title="Editar" aria-label="Editar">
                            <FiEdit2 />
                          </BotaoIcone>
                        )}
                        {podeExcluir && (
                          <BotaoIcone onClick={() => excluirCategoria(c)} title="Excluir" aria-label="Excluir">
                            <FiTrash2 />
                          </BotaoIcone>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Tabela>
            </Rolavel>
          )}
        </Cartao>
      )}

      <FormProduto
        aberto={editProduto !== undefined}
        produto={editProduto ?? null}
        categorias={categorias ?? []}
        aoFechar={() => setEditProduto(undefined)}
        aoSalvar={salvarProduto}
      />
      <FormCategoria
        aberto={editCategoria !== undefined}
        categoria={editCategoria ?? null}
        proximaOrdem={(categorias ?? []).reduce((m, c) => Math.max(m, c.ordem + 1), 0)}
        aoFechar={() => setEditCategoria(undefined)}
        aoSalvar={salvarCategoria}
      />
    </Pagina>
  );
}
