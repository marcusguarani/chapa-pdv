'use client';

import React, { useRef } from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import { ThemeProvider } from 'styled-components';
import { SWRConfig } from 'swr';
import { fetcher } from '@/lib/fetcher';
import { AppStore, criarStore } from '@/store/carrinho';
import { GlobalStyle } from '@/styles/global';
import { theme } from '@/styles/theme';
import { ToastProvider } from './Toast';

export function Providers({ children }: { children: React.ReactNode }) {
  const store = useRef<AppStore>();
  if (!store.current) store.current = criarStore();

  return (
    <ReduxProvider store={store.current}>
      <ThemeProvider theme={theme}>
        <GlobalStyle />
        <SWRConfig value={{ fetcher, revalidateOnFocus: true }}>
          <ToastProvider>{children}</ToastProvider>
        </SWRConfig>
      </ThemeProvider>
    </ReduxProvider>
  );
}
