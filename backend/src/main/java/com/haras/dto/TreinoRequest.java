package com.haras.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record TreinoRequest(
        @NotNull(message = "Treinador é obrigatório")
        Integer idPessoa,

        @NotNull(message = "Equino é obrigatório")
        Integer idEquino,

        @NotBlank(message = "Status é obrigatório")
        @Size(max = 45, message = "Status deve ter no máximo 45 caracteres")
        String status,

        @Size(max = 45, message = "Observações devem ter no máximo 45 caracteres")
        String observacoes,

        @NotNull(message = "Data/hora de início é obrigatória")
        LocalDateTime dataHoraInicio,

        LocalDateTime dataHoraFim,

        Double desempenho
) {}
