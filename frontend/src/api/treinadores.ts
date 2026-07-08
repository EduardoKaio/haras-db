import { http } from "./http";

export interface Treinador {
  idPessoa: number;
  nomePessoa: string;
  emailPessoa: string;
}

export const treinadoresApi = {
  listar: (params?: { nome?: string }) => http.get<Treinador[]>("/treinadores", params),
  buscar: (idPessoa: number) => http.get<Treinador>(`/treinadores/${idPessoa}`),
  criar: (idPessoa: number) => http.post<Treinador>("/treinadores", { idPessoa }),
  excluir: (idPessoa: number) => http.delete(`/treinadores/${idPessoa}`),
};
