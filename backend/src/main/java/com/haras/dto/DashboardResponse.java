package com.haras.dto;

public record DashboardResponse(
        GerenteStats gerente,
        VeterinarioStats veterinario,
        TratadorStats tratador,
        TreinadorStats treinador,
        CompetidorStats competidor,
        ProprietarioStats proprietario
) {

    public record GerenteStats(
            long totalPessoas,
            long totalEquinos,
            long totalColaboradores,
            long totalProprietarios,
            long contratosAtivos,
            long itensEstoqueBaixo,
            long movimentacoesUltimos30Dias,
            long limpezasUltimos30Dias,
            long atendimentosUltimos30Dias
    ) {}

    public record VeterinarioStats(
            long totalAtendimentos,
            long equinosAtendidosDistintos,
            long atendimentosUltimos30Dias
    ) {}

    public record TratadorStats(
            long totalLimpezas,
            long equinosTratadosDistintos
    ) {}

    public record TreinadorStats(
            long totalTreinos,
            long equinosTreinadosDistintos,
            Double desempenhoMedio
    ) {}

    public record CompetidorStats(
            long totalParticipacoes,
            long totalResultados,
            double premiacaoTotal
    ) {}

    public record ProprietarioStats(
            long totalEquinosProprios
    ) {}
}
