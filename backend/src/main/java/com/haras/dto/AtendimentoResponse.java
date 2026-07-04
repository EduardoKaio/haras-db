package com.haras.dto;

import java.time.LocalDateTime;
import java.util.List;

public record AtendimentoResponse(
        Integer idAtendimento,
        Integer idPessoa,
        String nomeVeterinario,
        Integer idEquino,
        String nomeEquino,
        Double valor,
        LocalDateTime dataHora,
        String diagnostico,
        String motivo,
        List<String> tratamentos,
        List<MedicamentoAplicadoResponse> medicamentos
) {}
