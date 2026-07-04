package com.haras.service;

import com.haras.dto.DashboardResponse;
import com.haras.repository.DashboardRepository;
import com.haras.security.PessoaUserDetails;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DashboardService {

    private final DashboardRepository dashboardRepository;

    public DashboardService(DashboardRepository dashboardRepository) {
        this.dashboardRepository = dashboardRepository;
    }

    public DashboardResponse montar(PessoaUserDetails user) {
        List<String> roles = user.getRoles();
        int idPessoa = user.getIdPessoa();

        return new DashboardResponse(
                roles.contains("ROLE_GERENTE") ? montarGerente() : null,
                roles.contains("ROLE_VETERINARIO") ? montarVeterinario(idPessoa) : null,
                roles.contains("ROLE_TRATADOR") ? montarTratador(idPessoa) : null,
                roles.contains("ROLE_TREINADOR") ? montarTreinador(idPessoa) : null,
                roles.contains("ROLE_COMPETIDOR") ? montarCompetidor(idPessoa) : null,
                roles.contains("ROLE_PROPRIETARIO") ? montarProprietario(idPessoa) : null
        );
    }

    private DashboardResponse.GerenteStats montarGerente() {
        return new DashboardResponse.GerenteStats(
                dashboardRepository.totalPessoas(),
                dashboardRepository.totalEquinos(),
                dashboardRepository.totalColaboradores(),
                dashboardRepository.totalProprietarios(),
                dashboardRepository.contratosAtivos(),
                dashboardRepository.itensEstoqueBaixo(),
                dashboardRepository.movimentacoesUltimos30Dias(),
                dashboardRepository.limpezasUltimos30Dias(),
                dashboardRepository.atendimentosUltimos30Dias()
        );
    }

    private DashboardResponse.VeterinarioStats montarVeterinario(int idPessoa) {
        return new DashboardResponse.VeterinarioStats(
                dashboardRepository.totalAtendimentosDoVeterinario(idPessoa),
                dashboardRepository.equinosAtendidosDistintosDoVeterinario(idPessoa),
                dashboardRepository.atendimentosUltimos30DiasDoVeterinario(idPessoa)
        );
    }

    private DashboardResponse.TratadorStats montarTratador(int idPessoa) {
        return new DashboardResponse.TratadorStats(
                dashboardRepository.totalLimpezasDoTratador(idPessoa),
                dashboardRepository.equinosTratadosDistintosDoTratador(idPessoa)
        );
    }

    private DashboardResponse.TreinadorStats montarTreinador(int idPessoa) {
        return new DashboardResponse.TreinadorStats(
                dashboardRepository.totalTreinosDoTreinador(idPessoa),
                dashboardRepository.equinosTreinadosDistintosDoTreinador(idPessoa),
                dashboardRepository.desempenhoMedioDoTreinador(idPessoa)
        );
    }

    private DashboardResponse.CompetidorStats montarCompetidor(int idPessoa) {
        return new DashboardResponse.CompetidorStats(
                dashboardRepository.totalParticipacoesDoCompetidor(idPessoa),
                dashboardRepository.totalResultadosDoCompetidor(idPessoa),
                dashboardRepository.premiacaoTotalDoCompetidor(idPessoa)
        );
    }

    private DashboardResponse.ProprietarioStats montarProprietario(int idPessoa) {
        return new DashboardResponse.ProprietarioStats(
                dashboardRepository.totalEquinosDoProprietario(idPessoa)
        );
    }
}
