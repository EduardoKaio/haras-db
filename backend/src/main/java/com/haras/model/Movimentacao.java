package com.haras.model;

import java.time.LocalDateTime;

public record Movimentacao(
        Integer idMovimentacao,
        Double valorUnitario,
        Double quantidadeMovimentada,
        LocalDateTime dataHora,
        String tipoMovimento,
        String motivoMovimento,
        Integer idItemEstoque
) {}
