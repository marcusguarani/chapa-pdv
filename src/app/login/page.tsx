import { Login } from './Login';

export const metadata = { title: 'Entrar' };
export const dynamic = 'force-dynamic';

export default function LoginPage() {
  return <Login demo={process.env.DEMO_MODE === 'true'} />;
}
