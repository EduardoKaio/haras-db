package com.haras.dto;

public record ResultadoResponse(
        Integer idResultado,
        Double valorPremiacao,
        Integer colocacao,
        Integer idSenha,
        Integer numero,
        String nomeCompetidor,
        String nomeCompeticao,
        String nomeCategoria,
        String nomeEquino
) {}
