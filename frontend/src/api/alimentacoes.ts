import { http } from "./http";

export interface Alimentacao {
  idAlimentacao: number;
  idEquino: number;
  nomeEquino: string;
  idItemEstoque: number;
  nomeItemEstoque: string;
  quantidade: number;
  dataHora: string;
  unidadeMedida: string;
}

export interface AlimentacaoInput {
  idEquino: number;
  idItemEstoque: number;
  quantidade: number;
  dataHora: string;
  unidadeMedida: string;
}

export const alimentacoesApi = {
  listar: (busca?: string) => http.get<Alimentacao[]>("/alimentacoes", { busca }),
  buscar: (id: number) => http.get<Alimentacao>(`/alimentacoes/${id}`),
  criar: (data: AlimentacaoInput) => http.post<Alimentacao>("/alimentacoes", data),
  excluir: (id: number) => http.delete(`/alimentacoes/${id}`),
};
