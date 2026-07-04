package com.haras.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Requisição de criação/edição de Atendimento veterinário.
 * Os campos {@code tratamentos} e {@code medicamentos} são opcionais: permitem cadastrar tudo em
 * uma única chamada (POST). Após criado, também podem ser gerenciados incrementalmente pelos
 * sub-recursos /api/atendimentos/{id}/tratamentos e /api/atendimentos/{id}/medicamentos.
 * No PUT, apenas os campos principais do Atendimento são atualizados.
 */
public record AtendimentoRequest(
        @NotNull(message = "Médico veterinário é obrigatório")
        Integer idPessoa,

        @NotNull(message = "Equino é obrigatório")
        Integer idEquino,

        @NotNull(message = "Valor é obrigatório")
        @PositiveOrZero(message = "Valor não pode ser negativo")
        Double valor,

        @NotNull(message = "Data/hora é obrigatória")
        LocalDateTime dataHora,

        @NotBlank(message = "Diagnóstico é obrigatório")
        String diagnostico,

        @NotBlank(message = "Motivo é obrigatório")
        @Size(max = 200, message = "Motivo deve ter no máximo 200 caracteres")
        String motivo,

        @Valid
        List<String> tratamentos,

        @Valid
        List<MedicamentoAplicadoRequest> medicamentos
) {}
