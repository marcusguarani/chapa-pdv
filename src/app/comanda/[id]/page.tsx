import { notFound, redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { db, schema } from '@/db';
import { sessaoAtual } from '@/lib/api';
import { PAGAMENTOS, TIPOS } from '@/lib/constantes';
import { brl, dataHora, numeroPedido } from '@/lib/formato';
import { Imprimir } from './Imprimir';

export const metadata = { title: 'Comanda' };

// Layout de cupom para impressora térmica de 80mm (também funciona em A4)
const CSS = `
  @page { size: 80mm auto; margin: 4mm; }
  body { background: #e5e7eb !important; }
  .cupom {
    width: 80mm; margin: 24px auto; background: #fff; padding: 6mm 5mm;
    font: 12.5px/1.4 ui-monospace, 'Courier New', monospace; color: #000;
    box-shadow: 0 6px 24px rgba(0,0,0,.15);
  }
  .c { text-align: center; }
  h1 { font-size: 16px; font-weight: 800; letter-spacing: .04em; }
  .num { font-size: 24px; font-weight: 800; margin: 4px 0; }
  .tipo { display: inline-block; border: 2px solid #000; padding: 1px 8px; font-weight: 800; font-size: 14px; letter-spacing: .06em; }
  hr { border: 0; border-top: 1px dashed #000; margin: 8px 0; }
  .linha { display: flex; justify-content: space-between; gap: 8px; }
  .item { margin: 4px 0; }
  .item .q { font-weight: 800; }
  .obs { padding-left: 18px; font-style: italic; }
  .destaque { font-weight: 800; font-size: 15px; }
  .rodape { font-size: 11px; }
  .acoes-tela { display: flex; gap: 8px; justify-content: center; margin: 16px auto; }
  .acoes-tela button {
    font: 600 14px system-ui, sans-serif; padding: 10px 18px; border-radius: 8px; border: 0;
    background: #FF7A1A; color: #fff; cursor: pointer;
  }
  .acoes-tela button.sec { background: #fff; color: #1c1f24; border: 1px solid #d1d5db; }
  @media print {
    body { background: #fff !important; }
    .cupom { margin: 0; box-shadow: none; width: auto; padding: 0; }
    .acoes-tela { display: none; }
  }
`;

export default async function ComandaPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { auto?: string };
}) {
  if (!(await sessaoAtual())) redirect('/login');

  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();

  const pedido = await db.query.pedidos.findFirst({
    where: eq(schema.pedidos.id, id),
    with: { itens: true, cliente: true, operador: { columns: { nome: true } } },
  });
  if (!pedido) notFound();

  const troco = pedido.trocoPara ? pedido.trocoPara - pedido.total : 0;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Imprimir automatico={searchParams.auto !== '0'} />
      <div className="cupom">
        <div className="c">
          <h1>CHAPA PDV</h1>
          <div>Comanda de produção</div>
          <div className="num">{numeroPedido(pedido.id)}</div>
          <span className="tipo">
            {TIPOS[pedido.tipo].toUpperCase()}
            {pedido.tipo === 'MESA' && ` ${String(pedido.mesa).padStart(2, '0')}`}
          </span>
        </div>
        <hr />
        <div className="linha">
          <span>Data:</span>
          <span>{dataHora(pedido.createdAt)}</span>
        </div>
        {pedido.nomeCliente && (
          <div className="linha">
            <span>Cliente:</span>
            <span>{pedido.nomeCliente}</span>
          </div>
        )}
        <div className="linha">
          <span>Operador:</span>
          <span>{pedido.operador?.nome}</span>
        </div>
        <hr />
        {pedido.itens.map((i) => (
          <div className="item" key={i.id}>
            <div className="linha">
              <span>
                <span className="q">{i.quantidade}x</span> {i.nome}
              </span>
              <span>{brl(i.total)}</span>
            </div>
            {i.observacao && <div className="obs">» {i.observacao}</div>}
          </div>
        ))}
        {pedido.observacao && (
          <>
            <hr />
            <div className="destaque">OBS: {pedido.observacao}</div>
          </>
        )}
        <hr />
        <div className="linha">
          <span>Subtotal</span>
          <span>{brl(pedido.subtotal)}</span>
        </div>
        {pedido.taxaEntrega > 0 && (
          <div className="linha">
            <span>Taxa de entrega</span>
            <span>{brl(pedido.taxaEntrega)}</span>
          </div>
        )}
        {pedido.desconto > 0 && (
          <div className="linha">
            <span>Desconto</span>
            <span>-{brl(pedido.desconto)}</span>
          </div>
        )}
        <div className="linha destaque">
          <span>TOTAL</span>
          <span>{brl(pedido.total)}</span>
        </div>
        <div className="linha">
          <span>Pagamento</span>
          <span>{PAGAMENTOS[pedido.pagamento]}</span>
        </div>
        {pedido.trocoPara && (
          <div className="linha">
            <span>Troco p/ {brl(pedido.trocoPara)}</span>
            <span>levar {brl(troco)}</span>
          </div>
        )}
        {pedido.tipo === 'DELIVERY' && pedido.cliente && (
          <>
            <hr />
            <div className="destaque">ENTREGA</div>
            <div>{pedido.cliente.nome}</div>
            <div>{pedido.cliente.telefone}</div>
            <div>{pedido.cliente.endereco}</div>
            {pedido.cliente.bairro && <div>{pedido.cliente.bairro}</div>}
            {pedido.cliente.referencia && <div>Ref.: {pedido.cliente.referencia}</div>}
          </>
        )}
        <hr />
        <div className="c rodape">Obrigado pela preferência!</div>
      </div>
    </>
  );
}
