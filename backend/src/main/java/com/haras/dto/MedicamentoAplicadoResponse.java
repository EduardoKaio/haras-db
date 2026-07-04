package com.haras.dto;

public record MedicamentoAplicadoResponse(
        Integer idItemEstoque,
        String nome,
        String unidadeMedida,
        Double dosagem
) {}
