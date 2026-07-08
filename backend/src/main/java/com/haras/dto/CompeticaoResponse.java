package com.haras.dto;

import java.time.LocalDate;

public record CompeticaoResponse(
        Integer idCompeticao,
        String nome,
        LocalDate dataInicio,
        String cidade,
        String uf,
        LocalDate dataFim
) {}
