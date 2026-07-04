package com.haras.model;

import java.time.LocalDateTime;

public record Treino(
        Integer idTreino,
        String status,
        String observacoes,
        LocalDateTime dataHoraInicio,
        LocalDateTime dataHoraFim,
        Double desempenho,
        Integer idEquino,
        Integer idPessoa
) {}
