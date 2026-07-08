import { http } from "./http";

export interface Competicao {
  idCompeticao: number;
  nome: string;
  dataInicio: string;
  cidade: string;
  uf: string;
  dataFim: string | null;
}

export interface CompeticaoInput {
  nome: string;
  dataInicio: string;
  cidade: string;
  uf: string;
  dataFim: string | null;
}

export const competicoesApi = {
  listar: (params?: { nome?: string }) => http.get<Competicao[]>("/competicoes", params),
  buscar: (id: number) => http.get<Competicao>(`/competicoes/${id}`),
  criar: (data: CompeticaoInput) => http.post<Competicao>("/competicoes", data),
  atualizar: (id: number, data: CompeticaoInput) => http.put<Competicao>(`/competicoes/${id}`, data),
  excluir: (id: number) => http.delete(`/competicoes/${id}`),
};
