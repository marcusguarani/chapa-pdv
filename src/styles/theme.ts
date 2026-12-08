export const theme = {
  cores: {
    primaria: '#FF7A1A',
    primariaEscura: '#E5640A',
    primariaClara: '#FFF1E6',
    escuro: '#1C1F24',
    escuro2: '#262A31',
    escuro3: '#33383F',
    fundo: '#F4F5F7',
    superficie: '#FFFFFF',
    borda: '#E4E6EA',
    texto: '#1C1F24',
    textoSuave: '#6B7280',
    textoClaro: '#9CA3AF',
    sucesso: '#16A34A',
    sucessoClaro: '#DCFCE7',
    perigo: '#DC2626',
    perigoClaro: '#FEE2E2',
    aviso: '#D97706',
    info: '#2563EB',
  },
  raio: '12px',
  raioP: '8px',
  sombra: '0 1px 2px rgba(16, 24, 40, 0.06), 0 1px 3px rgba(16, 24, 40, 0.08)',
  sombraG: '0 12px 32px rgba(16, 24, 40, 0.18)',
  bp: {
    mobile: '@media (max-width: 767px)',
    tablet: '@media (max-width: 1099px)',
  },
} as const;

export type Tema = typeof theme;
