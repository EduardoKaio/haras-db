package com.haras.model;

public record Resultado(
        Integer idResultado,
        Double valorPremiacao,
        Integer colocacao,
        Integer idSenha
) {}
