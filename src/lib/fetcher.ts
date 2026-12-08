/** Cliente HTTP mínimo para as rotas da API (usado com SWR e nas ações). */
export async function api<T = unknown>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...resto } = init ?? {};
  const resp = await fetch(url, {
    ...resto,
    headers: { 'Content-Type': 'application/json', ...(resto.headers ?? {}) },
    body: json !== undefined ? JSON.stringify(json) : resto.body,
  });

  if (resp.status === 401 && typeof window !== 'undefined' && !url.startsWith('/api/auth')) {
    window.location.href = '/login?expirou=1';
  }

  const corpo = resp.status === 204 ? null : await resp.json().catch(() => null);
  if (!resp.ok) throw new Error(corpo?.erro ?? `Erro ${resp.status}`);
  return corpo as T;
}

export const fetcher = <T,>(url: string) => api<T>(url);
