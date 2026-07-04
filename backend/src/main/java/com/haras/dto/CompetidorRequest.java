package com.haras.dto;

import jakarta.validation.constraints.NotNull;

public record CompetidorRequest(
        @NotNull(message = "Colaborador é obrigatório")
        Integer idPessoa
) {}
