import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';

export type ItemCarrinho = {
  produtoId: number;
  nome: string;
  preco: number;
  quantidade: number;
  observacao?: string;
};

type EstadoCarrinho = { itens: ItemCarrinho[] };

const carrinhoSlice = createSlice({
  name: 'carrinho',
  initialState: { itens: [] } as EstadoCarrinho,
  reducers: {
    adicionar(state, { payload }: PayloadAction<Omit<ItemCarrinho, 'quantidade'>>) {
      const item = state.itens.find((i) => i.produtoId === payload.produtoId);
      if (item) item.quantidade += 1;
      else state.itens.push({ ...payload, quantidade: 1 });
    },
    diminuir(state, { payload: produtoId }: PayloadAction<number>) {
      const item = state.itens.find((i) => i.produtoId === produtoId);
      if (!item) return;
      item.quantidade -= 1;
      if (item.quantidade <= 0) state.itens = state.itens.filter((i) => i.produtoId !== produtoId);
    },
    remover(state, { payload: produtoId }: PayloadAction<number>) {
      state.itens = state.itens.filter((i) => i.produtoId !== produtoId);
    },
    observar(state, { payload }: PayloadAction<{ produtoId: number; observacao: string }>) {
      const item = state.itens.find((i) => i.produtoId === payload.produtoId);
      if (item) item.observacao = payload.observacao;
    },
    limpar(state) {
      state.itens = [];
    },
  },
});

export const carrinho = carrinhoSlice.actions;

export const criarStore = () => configureStore({ reducer: { carrinho: carrinhoSlice.reducer } });

export type AppStore = ReturnType<typeof criarStore>;
export type RootState = ReturnType<AppStore['getState']>;
export const useAppDispatch: () => AppStore['dispatch'] = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export const selecionarTotais = (s: RootState) => {
  const itens = s.carrinho.itens;
  return {
    quantidade: itens.reduce((n, i) => n + i.quantidade, 0),
    subtotal: Math.round(itens.reduce((n, i) => n + i.preco * i.quantidade, 0) * 100) / 100,
  };
};
