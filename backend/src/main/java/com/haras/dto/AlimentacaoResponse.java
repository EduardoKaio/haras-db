package com.haras.dto;

import java.time.LocalDateTime;

public record AlimentacaoResponse(
        Integer idAlimentacao,
        Integer idEquino,
        String nomeEquino,
        Integer idItemEstoque,
        String nomeItemEstoque,
        Double quantidade,
        LocalDateTime dataHora,
        String unidadeMedida
) {}
