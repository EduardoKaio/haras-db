import { http } from "./http";

export interface Competidor {
  idPessoa: number;
  nomePessoa: string;
  emailPessoa: string;
}

export const competidoresApi = {
  listar: (params?: { nome?: string }) => http.get<Competidor[]>("/competidores", params),
  buscar: (idPessoa: number) => http.get<Competidor>(`/competidores/${idPessoa}`),
  criar: (idPessoa: number) => http.post<Competidor>("/competidores", { idPessoa }),
  excluir: (idPessoa: number) => http.delete(`/competidores/${idPessoa}`),
};
