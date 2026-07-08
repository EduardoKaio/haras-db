package com.haras.dto;

public record SenhaResponse(
        Integer idSenha,
        Double valor,
        Integer numero,
        Integer idPessoa,
        String nomeCompetidor,
        Integer idCompeticao,
        String nomeCompeticao,
        Integer idCategoria,
        String nomeCategoria,
        Integer idEquino,
        String nomeEquino
) {}
