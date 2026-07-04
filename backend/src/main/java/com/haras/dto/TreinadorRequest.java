package com.haras.dto;

import jakarta.validation.constraints.NotNull;

public record TreinadorRequest(
        @NotNull(message = "Colaborador é obrigatório")
        Integer idPessoa
) {}
