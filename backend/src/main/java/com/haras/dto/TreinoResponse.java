package com.haras.dto;

import java.time.LocalDateTime;

public record TreinoResponse(
        Integer idTreino,
        Integer idPessoa,
        String nomeTreinador,
        Integer idEquino,
        String nomeEquino,
        String status,
        String observacoes,
        LocalDateTime dataHoraInicio,
        LocalDateTime dataHoraFim,
        Double desempenho
) {}
