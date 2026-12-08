'use client';

import React, { useState } from 'react';
import { useServerInsertedHTML } from 'next/navigation';
import { ServerStyleSheet, StyleSheetManager } from 'styled-components';

// Coleta o CSS do styled-components no servidor para evitar "piscar" sem estilo
export default function StyledComponentsRegistry({ children }: { children: React.ReactNode }) {
  const [folha] = useState(() => new ServerStyleSheet());

  useServerInsertedHTML(() => {
    const estilos = folha.getStyleElement();
    folha.instance.clearTag();
    return <>{estilos}</>;
  });

  if (typeof window !== 'undefined') return <>{children}</>;
  return <StyleSheetManager sheet={folha.instance}>{children}</StyleSheetManager>;
}
