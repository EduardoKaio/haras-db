package com.haras.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ResultadoRequest(
        Double valorPremiacao,

        @NotNull(message = "Colocação é obrigatória")
        @Positive(message = "Colocação deve ser maior que zero")
        Integer colocacao,

        @NotNull(message = "Senha (inscrição) é obrigatória")
        Integer idSenha
) {}
