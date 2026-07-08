import { http } from "./http";

export interface Categoria {
  idCategoria: number;
  nome: string;
}

export interface CategoriaInput {
  nome: string;
}

export const categoriasApi = {
  listar: (params?: { nome?: string }) => http.get<Categoria[]>("/categorias", params),
  buscar: (id: number) => http.get<Categoria>(`/categorias/${id}`),
  criar: (data: CategoriaInput) => http.post<Categoria>("/categorias", data),
  atualizar: (id: number, data: CategoriaInput) => http.put<Categoria>(`/categorias/${id}`, data),
  excluir: (id: number) => http.delete(`/categorias/${id}`),
};
