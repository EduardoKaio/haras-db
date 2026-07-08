import { http } from "./http";

export interface Resultado {
  idResultado: number;
  valorPremiacao: number | null;
  colocacao: number;
  idSenha: number;
  numero: number;
  nomeCompetidor: string;
  nomeCompeticao: string;
  nomeCategoria: string;
  nomeEquino: string;
}

export interface ResultadoInput {
  valorPremiacao: number | null;
  colocacao: number;
  idSenha: number;
}

export const resultadosApi = {
  listar: () => http.get<Resultado[]>("/resultados"),
  buscar: (id: number) => http.get<Resultado>(`/resultados/${id}`),
  criar: (data: ResultadoInput) => http.post<Resultado>("/resultados", data),
  atualizar: (id: number, data: ResultadoInput) => http.put<Resultado>(`/resultados/${id}`, data),
  excluir: (id: number) => http.delete(`/resultados/${id}`),
};
