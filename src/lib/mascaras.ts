// Regras de formatação compartilhadas entre formulários (tela) e API (servidor)

/** Letras (com acento), espaços e pontuação comum em nomes: ' & . , ( ) / - */
export const REGEX_NOME = /^[\p{L}\s'&.,()/-]+$/u;
const FORA_DO_NOME = /[^\p{L}\s'&.,()/-]/gu;

/** Remove o que não pode existir num nome (números, símbolos) enquanto o usuário digita. */
export const filtrarNome = (v: string) => v.replace(FORA_DO_NOME, '').replace(/\s{2,}/g, ' ');

/**
 * Máscara de moeda: aceita só dígitos e preenche da direita para a esquerda.
 * "2" → "0,02" · "2550" → "25,50" · "123456" → "1.234,56"
 */
export function mascararMoeda(v: string) {
  const digitos = v.replace(/\D/g, '').replace(/^0+/, '').slice(0, 7);
  if (!digitos) return '';
  const centavos = Number(digitos);
  return (centavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** "1.234,56" → 1234.56 */
export const moedaParaNumero = (v: string) => Number(v.replace(/\./g, '').replace(',', '.')) || 0;

/** 25.5 → "25,50" */
export const numeroParaMoeda = (n: number) =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
