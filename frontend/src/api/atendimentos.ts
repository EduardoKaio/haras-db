import { http } from "./http";

export interface MedicamentoAplicado {
  idItemEstoque: number;
  nome: string;
  unidadeMedida: string;
  dosagem: number;
}

export interface Atendimento {
  idAtendimento: number;
  idPessoa: number;
  nomeVeterinario: string;
  idEquino: number;
  nomeEquino: string;
  valor: number;
  dataHora: string;
  diagnostico: string;
  motivo: string;
  tratamentos: string[];
  medicamentos: MedicamentoAplicado[];
}

export interface MedicamentoAplicadoInput {
  idItemEstoque: number;
  dosagem: number;
}

export interface AtendimentoInput {
  idPessoa: number;
  idEquino: number;
  valor: number;
  dataHora: string;
  diagnostico: string;
  motivo: string;
  tratamentos?: string[];
  medicamentos?: MedicamentoAplicadoInput[];
}

export const atendimentosApi = {
  listar: (busca?: string, valorMin?: number, valorMax?: number) => {
    const params: Record<string, string> = {};
    if (busca) params.busca = busca;
    if (valorMin !== undefined) params.valorMin = valorMin.toString();
    if (valorMax !== undefined) params.valorMax = valorMax.toString();
    return http.get<Atendimento[]>("/atendimentos", params);
  },
  buscar: (id: number) => http.get<Atendimento>(`/atendimentos/${id}`),
  criar: (data: AtendimentoInput) => http.post<Atendimento>("/atendimentos", data),
  atualizar: (id: number, data: AtendimentoInput) => http.put<Atendimento>(`/atendimentos/${id}`, data),
  excluir: (id: number) => http.delete(`/atendimentos/${id}`),

  // Sub-recursos: gestão incremental de tratamentos e medicamentos de um atendimento já existente.
  listarTratamentos: (id: number) => http.get<string[]>(`/atendimentos/${id}/tratamentos`),
  adicionarTratamento: (id: number, tratamento: string) =>
    http.post<void>(`/atendimentos/${id}/tratamentos`, { tratamento }),
  removerTratamento: (id: number, texto: string) =>
    http.delete(`/atendimentos/${id}/tratamentos?texto=${encodeURIComponent(texto)}`),

  listarMedicamentos: (id: number) => http.get<MedicamentoAplicado[]>(`/atendimentos/${id}/medicamentos`),
  adicionarMedicamento: (id: number, data: MedicamentoAplicadoInput) =>
    http.post<void>(`/atendimentos/${id}/medicamentos`, data),
  removerMedicamento: (id: number, idItemEstoque: number) =>
    http.delete(`/atendimentos/${id}/medicamentos/${idItemEstoque}`),
};
