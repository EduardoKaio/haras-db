package com.haras.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record MovimentacaoRequest(
        @NotNull(message = "Item de estoque é obrigatório")
        Integer idItemEstoque,

        @NotNull(message = "Valor unitário é obrigatório")
        @Positive(message = "Valor unitário deve ser maior que zero")
        Double valorUnitario,

        @NotNull(message = "Quantidade movimentada é obrigatória")
        @Positive(message = "Quantidade movimentada deve ser maior que zero")
        Double quantidadeMovimentada,

        @NotNull(message = "Data/hora é obrigatória")
        LocalDateTime dataHora,

        @NotBlank(message = "Tipo de movimento é obrigatório")
        @Pattern(regexp = "ENTRADA|SAIDA", message = "Tipo de movimento deve ser ENTRADA ou SAIDA")
        String tipoMovimento,

        @NotBlank(message = "Motivo do movimento é obrigatório")
        @Size(max = 50, message = "Motivo deve ter no máximo 50 caracteres")
        String motivoMovimento
) {}
