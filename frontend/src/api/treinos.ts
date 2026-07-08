import { http } from "./http";

export interface Treino {
  idTreino: number;
  idPessoa: number;
  nomeTreinador: string;
  idEquino: number;
  nomeEquino: string;
  status: string;
  observacoes: string | null;
  dataHoraInicio: string;
  dataHoraFim: string | null;
  desempenho: number | null;
}

export interface TreinoInput {
  idPessoa: number;
  idEquino: number;
  status: string;
  observacoes: string | null;
  dataHoraInicio: string;
  dataHoraFim: string | null;
  desempenho: number | null;
}

export const treinosApi = {
  listar: (busca?: string, status?: string) =>
    http.get<Treino[]>("/treinos", { busca, status }),
  buscar: (id: number) => http.get<Treino>(`/treinos/${id}`),
  criar: (data: TreinoInput) => http.post<Treino>("/treinos", data),
  atualizar: (id: number, data: TreinoInput) => http.put<Treino>(`/treinos/${id}`, data),
  excluir: (id: number) => http.delete(`/treinos/${id}`),
};
