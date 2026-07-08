import { http } from "./http";

export interface Tratador {
  idPessoa: number;
  nomePessoa: string;
  emailPessoa: string;
}

export const tratadoresApi = {
  listar: (params?: { nome?: string }) => http.get<Tratador[]>("/tratadores", params),
  buscar: (idPessoa: number) => http.get<Tratador>(`/tratadores/${idPessoa}`),
  criar: (idPessoa: number) => http.post<Tratador>("/tratadores", { idPessoa }),
  excluir: (idPessoa: number) => http.delete(`/tratadores/${idPessoa}`),
};
