import { redirect } from 'next/navigation';
import { Shell } from '@/components/Shell';
import { sessaoAtual } from '@/lib/api';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const sessao = await sessaoAtual();
  if (!sessao) redirect('/login');
  return <Shell sessao={sessao}>{children}</Shell>;
}
