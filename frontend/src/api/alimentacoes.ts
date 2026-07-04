import { http } from "./http";

export interface Alimentacao {
  idAlimentacao: number;
  idEquino: number;
  nomeEquino: string;
  idItemEstoque: number;
  nomeItemEstoque: string;
  quantidade: number;
  dataHora: string;
}

export interface AlimentacaoInput {
  idEquino: number;
  idItemEstoque: number;
  quantidade: number;
  dataHora: string;
}

export const alimentacoesApi = {
  listar: () => http.get<Alimentacao[]>("/alimentacoes"),
  buscar: (id: number) => http.get<Alimentacao>(`/alimentacoes/${id}`),
  criar: (data: AlimentacaoInput) => http.post<Alimentacao>("/alimentacoes", data),
  excluir: (id: number) => http.delete(`/alimentacoes/${id}`),
};
