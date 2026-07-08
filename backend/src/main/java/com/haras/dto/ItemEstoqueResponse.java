package com.haras.dto;

import java.time.LocalDate;

public record ItemEstoqueResponse(
        Integer idItemEstoque,
        String nome,
        String unidadeMedida,
        LocalDate dataValidade,
        Double quantidadeAtual,
        String tipo,
        Double conteudo
) {}
