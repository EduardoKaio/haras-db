package com.haras.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class TreinadorRepository {

    private static final String SELECT_BASE = """
            SELECT t.id_pessoa, p.nome AS nome_pessoa, p.email AS email_pessoa
            FROM Treinador t
            JOIN Pessoa p ON p.id_pessoa = t.id_pessoa
            """;

    private final JdbcTemplate jdbcTemplate;

    public TreinadorRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public record TreinadorComPessoa(Integer idPessoa, String nomePessoa, String emailPessoa) {
    }

    private static TreinadorComPessoa mapRow(ResultSet rs, int rowNum) throws SQLException {
        return new TreinadorComPessoa(
                rs.getInt("id_pessoa"), rs.getString("nome_pessoa"), rs.getString("email_pessoa"));
    }

    public List<TreinadorComPessoa> findAll() {
        return jdbcTemplate.query(SELECT_BASE + " ORDER BY p.nome", TreinadorRepository::mapRow);
    }

    public List<TreinadorComPessoa> findAllFiltered(String busca) {
        StringBuilder sql = new StringBuilder(SELECT_BASE);
        List<Object> params = new ArrayList<>();
        if (busca != null && !busca.isBlank()) {
            sql.append(" WHERE LOWER(p.nome) LIKE ?");
            params.add("%" + busca.toLowerCase() + "%");
        }
        sql.append(" ORDER BY p.nome");
        return jdbcTemplate.query(sql.toString(), TreinadorRepository::mapRow, params.toArray());
    }

    public Optional<TreinadorComPessoa> findById(int idPessoa) {
        return jdbcTemplate.query(SELECT_BASE + " WHERE t.id_pessoa = ?", TreinadorRepository::mapRow, idPessoa)
                .stream().findFirst();
    }

    public boolean existsById(int idPessoa) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM Treinador WHERE id_pessoa = ?", Integer.class, idPessoa);
        return count != null && count > 0;
    }

    public void insert(int idPessoa) {
        jdbcTemplate.update("INSERT INTO Treinador (id_pessoa) VALUES (?)", idPessoa);
    }

    public void delete(int idPessoa) {
        jdbcTemplate.update("DELETE FROM Treinador WHERE id_pessoa = ?", idPessoa);
    }
}
