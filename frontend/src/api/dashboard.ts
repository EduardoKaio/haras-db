import { http } from "./http";

export interface GerenteStats {
  totalPessoas: number;
  totalEquinos: number;
  totalColaboradores: number;
  totalProprietarios: number;
  contratosAtivos: number;
  itensEstoqueBaixo: number;
  movimentacoesUltimos30Dias: number;
  limpezasUltimos30Dias: number;
  atendimentosUltimos30Dias: number;
}

export interface VeterinarioStats {
  totalAtendimentos: number;
  equinosAtendidosDistintos: number;
  atendimentosUltimos30Dias: number;
}

export interface TratadorStats {
  totalLimpezas: number;
  equinosTratadosDistintos: number;
}

export interface TreinadorStats {
  totalTreinos: number;
  equinosTreinadosDistintos: number;
  desempenhoMedio: number | null;
}

export interface CompetidorStats {
  totalParticipacoes: number;
  totalResultados: number;
  premiacaoTotal: number;
}

export interface ProprietarioStats {
  totalEquinosProprios: number;
}

export interface DashboardResponse {
  gerente: GerenteStats | null;
  veterinario: VeterinarioStats | null;
  tratador: TratadorStats | null;
  treinador: TreinadorStats | null;
  competidor: CompetidorStats | null;
  proprietario: ProprietarioStats | null;
}

export const dashboardApi = {
  buscar: () => http.get<DashboardResponse>("/dashboard"),
};
