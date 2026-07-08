package com.haras.model;

import java.time.LocalDate;

public record Competicao(
        Integer idCompeticao,
        String nome,
        LocalDate dataInicio,
        String cidade,
        String uf,
        LocalDate dataFim
) {}
