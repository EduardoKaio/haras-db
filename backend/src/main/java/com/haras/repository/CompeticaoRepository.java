package com.haras.repository;

import com.haras.model.Competicao;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Types;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class CompeticaoRepository {

    private final JdbcTemplate jdbcTemplate;

    public CompeticaoRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private static Competicao mapRow(ResultSet rs, int rowNum) throws SQLException {
        Date dataFim = rs.getDate("data_fim");
        return new Competicao(
                rs.getInt("id_competicao"),
                rs.getString("nome"),
                rs.getDate("data_inicio").toLocalDate(),
                rs.getString("cidade"),
                rs.getString("uf"),
                dataFim == null ? null : dataFim.toLocalDate());
    }

    public List<Competicao> findAll() {
        return jdbcTemplate.query("SELECT * FROM Competicao ORDER BY data_inicio DESC", CompeticaoRepository::mapRow);
    }

    public List<Competicao> findAllFiltered(String busca) {
        StringBuilder sql = new StringBuilder("SELECT * FROM Competicao WHERE 1=1");
        List<Object> params = new ArrayList<>();
        if (busca != null && !busca.isBlank()) {
            sql.append(" AND (LOWER(nome) LIKE ? OR LOWER(cidade) LIKE ?)");
            String likeTerm = "%" + busca.toLowerCase() + "%";
            params.add(likeTerm);
            params.add(likeTerm);
        }
        sql.append(" ORDER BY data_inicio DESC");
        return jdbcTemplate.query(sql.toString(), CompeticaoRepository::mapRow, params.toArray());
    }

    public Optional<Competicao> findById(int id) {
        return jdbcTemplate.query("SELECT * FROM Competicao WHERE id_competicao = ?", CompeticaoRepository::mapRow, id)
                .stream().findFirst();
    }

    public int insert(Competicao competicao) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO Competicao (nome, data_inicio, cidade, uf, data_fim) VALUES (?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, competicao.nome());
            ps.setDate(2, Date.valueOf(competicao.dataInicio()));
            ps.setString(3, competicao.cidade());
            ps.setString(4, competicao.uf());
            if (competicao.dataFim() == null) {
                ps.setNull(5, Types.DATE);
            } else {
                ps.setDate(5, Date.valueOf(competicao.dataFim()));
            }
            return ps;
        }, keyHolder);
        return keyHolder.getKey().intValue();
    }

    public void update(int id, Competicao competicao) {
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "UPDATE Competicao SET nome = ?, data_inicio = ?, cidade = ?, uf = ?, data_fim = ? WHERE id_competicao = ?");
            ps.setString(1, competicao.nome());
            ps.setDate(2, Date.valueOf(competicao.dataInicio()));
            ps.setString(3, competicao.cidade());
            ps.setString(4, competicao.uf());
            if (competicao.dataFim() == null) {
                ps.setNull(5, Types.DATE);
            } else {
                ps.setDate(5, Date.valueOf(competicao.dataFim()));
            }
            ps.setInt(6, id);
            return ps;
        });
    }

    public void delete(int id) {
        jdbcTemplate.update("DELETE FROM Competicao WHERE id_competicao = ?", id);
    }
}
