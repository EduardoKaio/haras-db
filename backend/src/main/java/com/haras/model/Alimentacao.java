package com.haras.model;

import java.time.LocalDateTime;

public record Alimentacao(
        Integer idAlimentacao,
        Double quantidade,
        LocalDateTime dataHora,
        Integer idEquino,
        Integer idItemEstoque,
        String unidadeMedida
) {}
