package com.haras.repository;

import com.haras.model.Categoria;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class CategoriaRepository {

    private final JdbcTemplate jdbcTemplate;

    public CategoriaRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private static Categoria mapRow(ResultSet rs, int rowNum) throws SQLException {
        return new Categoria(rs.getInt("id_categoria"), rs.getString("nome"));
    }

    public List<Categoria> findAll() {
        return jdbcTemplate.query("SELECT * FROM Categoria ORDER BY nome", CategoriaRepository::mapRow);
    }

    public List<Categoria> findAllFiltered(String busca) {
        StringBuilder sql = new StringBuilder("SELECT * FROM Categoria WHERE 1=1");
        List<Object> params = new ArrayList<>();
        if (busca != null && !busca.isBlank()) {
            sql.append(" AND LOWER(nome) LIKE ?");
            params.add("%" + busca.toLowerCase() + "%");
        }
        sql.append(" ORDER BY nome");
        return jdbcTemplate.query(sql.toString(), CategoriaRepository::mapRow, params.toArray());
    }

    public Optional<Categoria> findById(int id) {
        return jdbcTemplate.query("SELECT * FROM Categoria WHERE id_categoria = ?", CategoriaRepository::mapRow, id)
                .stream().findFirst();
    }

    public int insert(Categoria categoria) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO Categoria (nome) VALUES (?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, categoria.nome());
            return ps;
        }, keyHolder);
        return keyHolder.getKey().intValue();
    }

    public void update(int id, Categoria categoria) {
        jdbcTemplate.update("UPDATE Categoria SET nome = ? WHERE id_categoria = ?", categoria.nome(), id);
    }

    public void delete(int id) {
        jdbcTemplate.update("DELETE FROM Categoria WHERE id_categoria = ?", id);
    }
}
