package com.haras.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class MedicamentoRepository {

    private final JdbcTemplate jdbcTemplate;

    public MedicamentoRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public boolean existsById(int idItemEstoque) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM Medicamento WHERE id_item_estoque = ?", Integer.class, idItemEstoque);
        return count != null && count > 0;
    }

    public void insert(int idItemEstoque) {
        jdbcTemplate.update("INSERT INTO Medicamento (id_item_estoque) VALUES (?)", idItemEstoque);
    }

    public void delete(int idItemEstoque) {
        jdbcTemplate.update("DELETE FROM Medicamento WHERE id_item_estoque = ?", idItemEstoque);
    }
}
