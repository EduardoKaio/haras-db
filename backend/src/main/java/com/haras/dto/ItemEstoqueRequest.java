package com.haras.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record ItemEstoqueRequest(
        @NotBlank(message = "Nome é obrigatório")
        @Size(max = 100, message = "Nome deve ter no máximo 100 caracteres")
        String nome,

        @NotBlank(message = "Unidade de medida é obrigatória")
        @Size(max = 2, message = "Unidade de medida deve ter no máximo 2 caracteres")
        String unidadeMedida,

        @NotNull(message = "Data de validade é obrigatória")
        LocalDate dataValidade,

        @NotNull(message = "Quantidade atual é obrigatória")
        @PositiveOrZero(message = "Quantidade atual não pode ser negativa")
        Double quantidadeAtual,

        // Usado apenas na criação, para decidir em qual tabela de especialização inserir
        // (Medicamento ou Alimento). Ignorado em atualizações — o subtipo é imutável após o cadastro.
        @NotBlank(message = "Tipo é obrigatório")
        @Pattern(regexp = "MEDICAMENTO|ALIMENTO", message = "Tipo deve ser MEDICAMENTO ou ALIMENTO")
        String tipo,

        @NotNull(message = "Quantidade de conteúdo é obrigatória")
        @PositiveOrZero(message = "Quantidade de conteúdo não pode ser negativa")
        Double conteudo
) {}
