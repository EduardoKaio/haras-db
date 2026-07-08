package com.haras.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class CompetidorRepository {

    private static final String SELECT_BASE = """
            SELECT c.id_pessoa, p.nome AS nome_pessoa, p.email AS email_pessoa
            FROM Competidor c
            JOIN Pessoa p ON p.id_pessoa = c.id_pessoa
            """;

    private final JdbcTemplate jdbcTemplate;

    public CompetidorRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public record CompetidorComPessoa(Integer idPessoa, String nomePessoa, String emailPessoa) {
    }

    private static CompetidorComPessoa mapRow(ResultSet rs, int rowNum) throws SQLException {
        return new CompetidorComPessoa(
                rs.getInt("id_pessoa"), rs.getString("nome_pessoa"), rs.getString("email_pessoa"));
    }

    public List<CompetidorComPessoa> findAll() {
        return jdbcTemplate.query(SELECT_BASE + " ORDER BY p.nome", CompetidorRepository::mapRow);
    }

    public List<CompetidorComPessoa> findAllFiltered(String busca) {
        StringBuilder sql = new StringBuilder(SELECT_BASE);
        List<Object> params = new ArrayList<>();
        if (busca != null && !busca.isBlank()) {
            sql.append(" WHERE LOWER(p.nome) LIKE ?");
            params.add("%" + busca.toLowerCase() + "%");
        }
        sql.append(" ORDER BY p.nome");
        return jdbcTemplate.query(sql.toString(), CompetidorRepository::mapRow, params.toArray());
    }

    public Optional<CompetidorComPessoa> findById(int idPessoa) {
        return jdbcTemplate.query(SELECT_BASE + " WHERE c.id_pessoa = ?", CompetidorRepository::mapRow, idPessoa)
                .stream().findFirst();
    }

    public boolean existsById(int idPessoa) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM Competidor WHERE id_pessoa = ?", Integer.class, idPessoa);
        return count != null && count > 0;
    }

    public void insert(int idPessoa) {
        jdbcTemplate.update("INSERT INTO Competidor (id_pessoa) VALUES (?)", idPessoa);
    }

    public void delete(int idPessoa) {
        jdbcTemplate.update("DELETE FROM Competidor WHERE id_pessoa = ?", idPessoa);
    }
}
