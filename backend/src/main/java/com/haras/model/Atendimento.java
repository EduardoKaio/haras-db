package com.haras.model;

import java.time.LocalDateTime;

public record Atendimento(
        Integer idAtendimento,
        Double valor,
        LocalDateTime dataHora,
        String diagnostico,
        String motivo,
        Integer idPessoa,
        Integer idEquino
) {}
