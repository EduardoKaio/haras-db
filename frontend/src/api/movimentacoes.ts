import { http } from "./http";

export type TipoMovimento = "ENTRADA" | "SAIDA";

export interface Movimentacao {
  idMovimentacao: number;
  idItemEstoque: number;
  nomeItemEstoque: string;
  valorUnitario: number;
  quantidadeMovimentada: number;
  dataHora: string;
  tipoMovimento: TipoMovimento;
  motivoMovimento: string;
}

export interface MovimentacaoInput {
  idItemEstoque: number;
  valorUnitario: number;
  quantidadeMovimentada: number;
  dataHora: string;
  tipoMovimento: TipoMovimento;
  motivoMovimento: string;
}

export const movimentacoesApi = {
  listar: () => http.get<Movimentacao[]>("/movimentacoes"),
  buscar: (id: number) => http.get<Movimentacao>(`/movimentacoes/${id}`),
  criar: (data: MovimentacaoInput) => http.post<Movimentacao>("/movimentacoes", data),
  excluir: (id: number) => http.delete(`/movimentacoes/${id}`),
};
