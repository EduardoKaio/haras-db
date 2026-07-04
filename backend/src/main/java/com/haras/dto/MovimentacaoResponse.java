package com.haras.dto;

import java.time.LocalDateTime;

public record MovimentacaoResponse(
        Integer idMovimentacao,
        Integer idItemEstoque,
        String nomeItemEstoque,
        Double valorUnitario,
        Double quantidadeMovimentada,
        LocalDateTime dataHora,
        String tipoMovimento,
        String motivoMovimento
) {}
