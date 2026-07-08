package com.haras.model;

public record Senha(
        Integer idSenha,
        Double valor,
        Integer numero,
        Integer idPessoa,
        Integer idCompeticao,
        Integer idCategoria,
        Integer idEquino
) {}
