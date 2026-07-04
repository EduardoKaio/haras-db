import { http } from "./http";

export interface Competidor {
  idPessoa: number;
  nomePessoa: string;
  emailPessoa: string;
}

export const competidoresApi = {
  listar: () => http.get<Competidor[]>("/competidores"),
  buscar: (idPessoa: number) => http.get<Competidor>(`/competidores/${idPessoa}`),
  criar: (idPessoa: number) => http.post<Competidor>("/competidores", { idPessoa }),
  excluir: (idPessoa: number) => http.delete(`/competidores/${idPessoa}`),
};
