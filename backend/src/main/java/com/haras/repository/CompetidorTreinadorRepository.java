package com.haras.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/**
 * Base comum (Competidor_Treinador), especialização de Colaborador que, por sua vez, é
 * especializada por Treinador e Competidor. Não tem endpoint próprio: a linha base é criada/removida
 * sob demanda ao cadastrar/remover um Treinador ou Competidor (uma pessoa pode acumular os dois papéis).
 */
@Repository
public class CompetidorTreinadorRepository {

    private final JdbcTemplate jdbcTemplate;

    public CompetidorTreinadorRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public boolean existsById(int idPessoa) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM Competidor_Treinador WHERE id_pessoa = ?", Integer.class, idPessoa);
        return count != null && count > 0;
    }

    public void insert(int idPessoa) {
        jdbcTemplate.update("INSERT INTO Competidor_Treinador (id_pessoa) VALUES (?)", idPessoa);
    }

    public void delete(int idPessoa) {
        jdbcTemplate.update("DELETE FROM Competidor_Treinador WHERE id_pessoa = ?", idPessoa);
    }
}
