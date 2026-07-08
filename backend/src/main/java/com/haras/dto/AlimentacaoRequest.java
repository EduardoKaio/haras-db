package com.haras.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record AlimentacaoRequest(
        @NotNull(message = "Equino é obrigatório")
        Integer idEquino,

        @NotNull(message = "Item de estoque (alimento) é obrigatório")
        Integer idItemEstoque,

        @NotNull(message = "Quantidade é obrigatória")
        @Positive(message = "Quantidade deve ser maior que zero")
        Double quantidade,

        @NotBlank(message = "Unidade de medida é obrigatória")
        @Size(max = 2, message = "Unidade de medida deve ter no máximo 2 caracteres")
        String unidadeMedida,

        @NotNull(message = "Data/hora é obrigatória")
        LocalDateTime dataHora
) {}
