// URL da API do backend (porta 8080 por padrão).
// Defina NEXT_PUBLIC_API_URL no arquivo .env.local — veja .env.example.
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';
