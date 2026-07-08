package com.haras.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CompeticaoRequest(
        @NotBlank(message = "Nome é obrigatório")
        @Size(max = 45, message = "Nome deve ter no máximo 45 caracteres")
        String nome,

        @NotNull(message = "Data de início é obrigatória")
        LocalDate dataInicio,

        @NotBlank(message = "Cidade é obrigatória")
        @Size(max = 45, message = "Cidade deve ter no máximo 45 caracteres")
        String cidade,

        @NotBlank(message = "UF é obrigatória")
        @Size(max = 2, message = "UF deve ter no máximo 2 caracteres")
        String uf,

        LocalDate dataFim
) {}
