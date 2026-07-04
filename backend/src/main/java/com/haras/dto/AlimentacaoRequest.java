package com.haras.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDateTime;

public record AlimentacaoRequest(
        @NotNull(message = "Equino é obrigatório")
        Integer idEquino,

        @NotNull(message = "Item de estoque (alimento) é obrigatório")
        Integer idItemEstoque,

        @NotNull(message = "Quantidade é obrigatória")
        @Positive(message = "Quantidade deve ser maior que zero")
        Double quantidade,

        @NotNull(message = "Data/hora é obrigatória")
        LocalDateTime dataHora
) {}
