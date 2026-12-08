'use client';

import { useEffect } from 'react';

export function Imprimir({ automatico }: { automatico: boolean }) {
  useEffect(() => {
    if (automatico) {
      const t = setTimeout(() => window.print(), 400);
      return () => clearTimeout(t);
    }
  }, [automatico]);

  return (
    <div className="acoes-tela">
      <button onClick={() => window.print()}>🖨️ Imprimir</button>
      <button onClick={() => window.close()} className="sec">
        Fechar
      </button>
    </div>
  );
}
