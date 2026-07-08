import { http } from "./http";

export type TipoItemEstoque = "MEDICAMENTO" | "ALIMENTO";

export interface ItemEstoque {
  idItemEstoque: number;
  nome: string;
  unidadeMedida: string;
  dataValidade: string;
  quantidadeAtual: number;
  tipo: TipoItemEstoque;
  conteudo: number;
}

export interface ItemEstoqueInput {
  nome: string;
  unidadeMedida: string;
  dataValidade: string;
  quantidadeAtual: number;
  tipo: TipoItemEstoque;
  conteudo: number;
}

export const itensEstoqueApi = {
  listar: (params?: { nome?: string }) => http.get<ItemEstoque[]>("/itens-estoque", params),
  buscar: (id: number) => http.get<ItemEstoque>(`/itens-estoque/${id}`),
  criar: (data: ItemEstoqueInput) => http.post<ItemEstoque>("/itens-estoque", data),
  atualizar: (id: number, data: ItemEstoqueInput) => http.put<ItemEstoque>(`/itens-estoque/${id}`, data),
  excluir: (id: number) => http.delete(`/itens-estoque/${id}`),
};
