package com.haras.dto;

import jakarta.validation.constraints.NotNull;

public record SenhaRequest(
        Double valor,

        @NotNull(message = "Número é obrigatório")
        Integer numero,

        @NotNull(message = "Competidor é obrigatório")
        Integer idPessoa,

        @NotNull(message = "Competição é obrigatória")
        Integer idCompeticao,

        @NotNull(message = "Categoria é obrigatória")
        Integer idCategoria,

        @NotNull(message = "Equino é obrigatório")
        Integer idEquino
) {}
