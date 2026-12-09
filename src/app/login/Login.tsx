'use client';

// Tela de login (client). O wrapper em page.tsx informa se o modo demo está ativo.
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import styled from 'styled-components';
import { FiBarChart2, FiEye, FiEyeOff, FiMonitor, FiPrinter, FiTruck, FiPlayCircle, FiUser } from 'react-icons/fi';
import { Botao, Campo, Entrada } from '@/components/ui';
import { Logo } from '@/components/marca/Logo';
import { api } from '@/lib/fetcher';

const schema = z.object({
  login: z.string().trim().min(1, 'Informe o login'),
  senha: z.string().min(1, 'Informe a senha'),
});
type Dados = z.infer<typeof schema>;

const CampoComIcone = styled.div`
  position: relative;
  input { padding-right: 44px; }
  button, .icone {
    position: absolute;
    right: 4px;
    top: 50%;
    transform: translateY(-50%);
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 17px;
    color: ${({ theme }) => theme.cores.textoSuave};
  }
  button:hover { color: ${({ theme }) => theme.cores.texto}; background: ${({ theme }) => theme.cores.fundo}; }
`;

const Tela = styled.main`
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  ${({ theme }) => theme.bp.tablet} { grid-template-columns: 1fr; }
`;

const Vitrine = styled.section`
  background:
    radial-gradient(circle at 85% 15%, rgba(255, 122, 26, 0.28), transparent 42%),
    radial-gradient(circle at 10% 90%, rgba(250, 204, 21, 0.12), transparent 40%),
    ${({ theme }) => theme.cores.escuro};
  color: #fff;
  padding: 48px 56px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  h1 { font-size: 40px; line-height: 1.1; letter-spacing: -0.03em; margin: 56px 0 16px; max-width: 520px; }
  h1 em { font-style: normal; color: ${({ theme }) => theme.cores.primaria}; }
  > div > p { color: #B8BDC6; font-size: 16px; max-width: 460px; }

  ul { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 40px; max-width: 520px; }
  li {
    display: flex; gap: 10px; align-items: flex-start;
    background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px; padding: 14px;
    svg { color: ${({ theme }) => theme.cores.primaria}; font-size: 18px; flex-shrink: 0; margin-top: 1px; }
    strong { display: block; font-size: 14px; }
    span { color: #9CA3AF; font-size: 12.5px; }
  }
  footer { color: #6B7280; font-size: 12px; margin-top: 32px; }

  ${({ theme }) => theme.bp.tablet} {
    padding: 28px 24px;
    h1 { font-size: 28px; margin-top: 28px; }
    ul, footer { display: none; }
  }
`;

const Formulario = styled.section`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;

  form { width: 100%; max-width: 380px; display: flex; flex-direction: column; gap: 16px; }
  h2 { font-size: 24px; letter-spacing: -0.02em; }
  .sub { color: ${({ theme }) => theme.cores.textoSuave}; margin-top: -10px; }
  .erro {
    background: ${({ theme }) => theme.cores.perigoClaro}; color: ${({ theme }) => theme.cores.perigo};
    padding: 10px 12px; border-radius: 8px; font-weight: 500;
  }
  .ou {
    display: flex; align-items: center; gap: 12px; color: ${({ theme }) => theme.cores.textoClaro}; font-size: 12px;
    &::before, &::after { content: ''; flex: 1; height: 1px; background: ${({ theme }) => theme.cores.borda}; }
  }
  .demo {
    background: ${({ theme }) => theme.cores.primariaClara};
    border: 1px dashed ${({ theme }) => theme.cores.primaria};
    border-radius: 12px; padding: 14px; font-size: 13px; color: #7C3F12;
    strong { display: block; margin-bottom: 2px; }
  }
`;

function ConteudoLogin({ demo }: { demo: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [erro, setErro] = useState(params.get('expirou') ? 'Sua sessão expirou. Entre novamente.' : '');
  const [entrandoDemo, setEntrandoDemo] = useState(false);
  const [verSenha, setVerSenha] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Dados>({ resolver: zodResolver(schema) });

  const destino = params.get('voltar') || '/dashboard';

  const entrar = async (dados: Dados) => {
    setErro('');
    try {
      await api('/api/auth/login', { method: 'POST', json: dados });
      router.replace(destino);
      router.refresh();
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  const entrarDemo = async () => {
    setErro('');
    setEntrandoDemo(true);
    try {
      await api('/api/auth/demo', { method: 'POST' });
      router.replace('/dashboard');
      router.refresh();
    } catch (e) {
      setErro((e as Error).message);
      setEntrandoDemo(false);
    }
  };

  return (
    <Tela>
      <Vitrine>
        <div>
          <Logo claro />
          <h1>
            O caixa da sua hamburgueria, <em>direto da chapa</em>.
          </h1>
          <p>Pedidos no balcão, mesas e delivery, painel da cozinha e vendas em tempo real — tudo no navegador.</p>
          <ul>
            <li><FiMonitor /><div><strong>PDV rápido</strong><span>Monte pedidos em poucos toques</span></div></li>
            <li><FiTruck /><div><strong>Delivery</strong><span>Cadastro do cliente e taxa de entrega</span></div></li>
            <li><FiPrinter /><div><strong>Comanda</strong><span>Impressão para a cozinha em 80mm</span></div></li>
            <li><FiBarChart2 /><div><strong>Dashboard</strong><span>Faturamento, ticket médio e mais vendidos</span></div></li>
          </ul>
        </div>
        <footer>Chapa PDV · projeto de portfólio por Marcus Guarani</footer>
      </Vitrine>

      <Formulario>
        <form onSubmit={handleSubmit(entrar)} noValidate>
          <h2>Entrar</h2>
          <p className="sub">Acesse com seu usuário de operador.</p>

          {erro && <div className="erro">{erro}</div>}

          <Campo rotulo="Login" erro={errors.login?.message}>
            <CampoComIcone>
              <Entrada autoComplete="username" placeholder="seu.login" {...register('login')} />
              <span className="icone" aria-hidden>
                <FiUser />
              </span>
            </CampoComIcone>
          </Campo>
          <Campo rotulo="Senha" erro={errors.senha?.message}>
            <CampoComIcone>
              <Entrada
                type={verSenha ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                {...register('senha')}
              />
              <button
                type="button"
                onClick={() => setVerSenha((v) => !v)}
                aria-label={verSenha ? 'Ocultar senha' : 'Mostrar senha'}
                title={verSenha ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {verSenha ? <FiEyeOff /> : <FiEye />}
              </button>
            </CampoComIcone>
          </Campo>

          <Botao type="submit" $tamanho="g" $bloco disabled={isSubmitting || entrandoDemo}>
            {isSubmitting ? 'Entrando…' : 'Entrar'}
          </Botao>

          {demo && (
            <>
              <div className="ou">ou</div>

              <Botao type="button" $variante="secundario" $tamanho="g" $bloco onClick={entrarDemo} disabled={entrandoDemo || isSubmitting}>
                <FiPlayCircle /> {entrandoDemo ? 'Abrindo demonstração…' : 'Entrar como demonstração'}
              </Botao>

              <div className="demo">
                <strong>Modo demonstração</strong>
                Explore o sistema com cardápio e pedidos de exemplo dos últimos 30 dias.
              </div>
            </>
          )}
        </form>
      </Formulario>
    </Tela>
  );
}

export function Login({ demo }: { demo: boolean }) {
  return (
    <Suspense>
      <ConteudoLogin demo={demo} />
    </Suspense>
  );
}
