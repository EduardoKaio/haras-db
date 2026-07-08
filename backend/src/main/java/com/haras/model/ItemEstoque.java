package com.haras.model;

import java.time.LocalDate;

public record ItemEstoque(
        Integer idItemEstoque,
        String nome,
        String unidadeMedida,
        LocalDate dataValidade,
        Double quantidadeAtual,
        Double conteudo
) {}
