package com.haras.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record MedicamentoAplicadoRequest(
        @NotNull(message = "Medicamento (item de estoque) é obrigatório")
        Integer idItemEstoque,

        @NotNull(message = "Dosagem é obrigatória")
        @Positive(message = "Dosagem deve ser maior que zero")
        Double dosagem
) {}
