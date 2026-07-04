package com.haras.dto;

import jakarta.validation.constraints.NotBlank;

public record TratamentoRequest(
        @NotBlank(message = "Descrição do tratamento é obrigatória")
        String tratamento
) {}
