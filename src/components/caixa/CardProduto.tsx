'use client';

import styled from 'styled-components';
import { FiPlus } from 'react-icons/fi';
import { ImagemProduto } from '../ImagemProduto';
import { brl } from '@/lib/formato';
import type { ProdutoDTO } from '@/lib/tipos';

const Card = styled.button`
  text-align: left;
  background: ${({ theme }) => theme.cores.superficie};
  border: 1px solid ${({ theme }) => theme.cores.borda};
  border-radius: ${({ theme }) => theme.raio};
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: border-color 0.15s, box-shadow 0.15s, transform 0.08s;
  position: relative;

  &:hover { border-color: ${({ theme }) => theme.cores.primaria}; box-shadow: ${({ theme }) => theme.sombra}; }
  &:active { transform: scale(0.98); }

  .info { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 4px; flex: 1; }
  strong { font-size: 14px; line-height: 1.25; }
  p {
    color: ${({ theme }) => theme.cores.textoSuave};
    font-size: 12px;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .rodape { display: flex; align-items: center; justify-content: space-between; margin-top: auto; padding-top: 6px; }
  .preco { font-weight: 700; font-size: 15px; }
  .mais {
    width: 28px; height: 28px; border-radius: 8px;
    background: ${({ theme }) => theme.cores.primariaClara}; color: ${({ theme }) => theme.cores.primaria};
    display: flex; align-items: center; justify-content: center;
  }
  .qtd {
    position: absolute; top: 8px; right: 8px;
    min-width: 26px; height: 26px; padding: 0 7px; border-radius: 999px;
    background: ${({ theme }) => theme.cores.primaria}; color: #fff;
    font-weight: 700; font-size: 13px;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 2px 6px rgba(255, 122, 26, 0.4);
  }
  .destaque {
    position: absolute; top: 8px; left: 8px;
    background: ${({ theme }) => theme.cores.escuro}; color: #fff;
    font-size: 10.5px; font-weight: 700; letter-spacing: 0.03em;
    padding: 3px 7px; border-radius: 6px;
  }
`;

export function CardProduto({
  produto,
  quantidade,
  aoAdicionar,
}: {
  produto: ProdutoDTO;
  quantidade: number;
  aoAdicionar: () => void;
}) {
  return (
    <Card onClick={aoAdicionar} title={`Adicionar ${produto.nome}`}>
      <ImagemProduto url={produto.imagemUrl} icone={produto.categoria?.icone} semente={produto.id} altura={92} />
      {produto.destaque && <span className="destaque">MAIS PEDIDO</span>}
      {quantidade > 0 && <span className="qtd">{quantidade}</span>}
      <div className="info">
        <strong>{produto.nome}</strong>
        <p>{produto.descricao}</p>
        <div className="rodape">
          <span className="preco">{brl(produto.preco)}</span>
          <span className="mais">
            <FiPlus />
          </span>
        </div>
      </div>
    </Card>
  );
}
