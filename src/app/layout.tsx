import type { Metadata, Viewport } from 'next';
import StyledComponentsRegistry from './registry';
import { Providers } from '@/components/Providers';

export const metadata: Metadata = {
  title: { default: 'Chapa PDV', template: '%s · Chapa PDV' },
  description: 'Ponto de venda web para hamburgueria — balcão, mesas, delivery, cozinha e dashboard de vendas.',
};

export const viewport: Viewport = {
  themeColor: '#1C1F24',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <StyledComponentsRegistry>
          <Providers>{children}</Providers>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
