import { http } from "./http";

export interface SenhaInscricao {
  idSenha: number;
  valor: number | null;
  numero: number;
  idPessoa: number;
  nomeCompetidor: string;
  idCompeticao: number;
  nomeCompeticao: string;
  idCategoria: number;
  nomeCategoria: string;
  idEquino: number;
  nomeEquino: string;
}

export interface SenhaInput {
  valor: number | null;
  numero: number;
  idPessoa: number;
  idCompeticao: number;
  idCategoria: number;
  idEquino: number;
}

export const senhasApi = {
  listar: () => http.get<SenhaInscricao[]>("/senhas"),
  buscar: (id: number) => http.get<SenhaInscricao>(`/senhas/${id}`),
  criar: (data: SenhaInput) => http.post<SenhaInscricao>("/senhas", data),
  atualizar: (id: number, data: SenhaInput) => http.put<SenhaInscricao>(`/senhas/${id}`, data),
  excluir: (id: number) => http.delete(`/senhas/${id}`),
};
