package com.haras.repository;

import com.haras.model.Alimentacao;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class AlimentacaoRepository {

    private static final String SELECT_BASE = """
            SELECT al.id_alimentacao, al.quantidade, al.data_hora, al.id_equino, al.id_item_estoque,
                   eq.nome AS nome_equino, ie.nome AS nome_item_estoque, al.unidade_medida
            FROM Alimentacao al
            JOIN Equino eq ON eq.id_equino = al.id_equino
            JOIN ItemEstoque ie ON ie.id_item_estoque = al.id_item_estoque
            """;

    private final JdbcTemplate jdbcTemplate;

    public AlimentacaoRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public record AlimentacaoRow(
            Integer idAlimentacao, Double quantidade, LocalDateTime dataHora,
            Integer idEquino, String nomeEquino, Integer idItemEstoque, String nomeItemEstoque, String unidadeMedida) {
    }

    private static AlimentacaoRow mapRow(ResultSet rs, int rowNum) throws SQLException {
        return new AlimentacaoRow(
                rs.getInt("id_alimentacao"),
                rs.getDouble("quantidade"),
                rs.getTimestamp("data_hora").toLocalDateTime(),
                rs.getInt("id_equino"),
                rs.getString("nome_equino"),
                rs.getInt("id_item_estoque"),
                rs.getString("nome_item_estoque"),
                rs.getString("unidade_medida"));
    }

    public List<AlimentacaoRow> findAll() {
        return jdbcTemplate.query(SELECT_BASE + " ORDER BY al.data_hora DESC", AlimentacaoRepository::mapRow);
    }

    public List<AlimentacaoRow> findAllFiltered(String busca) {
        StringBuilder sql = new StringBuilder(SELECT_BASE);
        List<Object> params = new ArrayList<>();
        if (busca != null && !busca.isBlank()) {
            sql.append(" WHERE LOWER(eq.nome) LIKE ? OR LOWER(ie.nome) LIKE ?");
            String likeTerm = "%" + busca.toLowerCase() + "%";
            params.add(likeTerm);
            params.add(likeTerm);
        }
        sql.append(" ORDER BY al.data_hora DESC");
        return jdbcTemplate.query(sql.toString(), AlimentacaoRepository::mapRow, params.toArray());
    }

    public Optional<AlimentacaoRow> findById(int id) {
        return jdbcTemplate.query(SELECT_BASE + " WHERE al.id_alimentacao = ?", AlimentacaoRepository::mapRow, id)
                .stream().findFirst();
    }

    public int insert(Alimentacao alimentacao) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO Alimentacao (quantidade, data_hora, id_equino, id_item_estoque, unidade_medida) VALUES (?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setDouble(1, alimentacao.quantidade());
            ps.setTimestamp(2, Timestamp.valueOf(alimentacao.dataHora()));
            ps.setInt(3, alimentacao.idEquino());
            ps.setInt(4, alimentacao.idItemEstoque());
            ps.setString(5, alimentacao.unidadeMedida());
            return ps;
        }, keyHolder);
        return keyHolder.getKey().intValue();
    }

    public void delete(int id) {
        jdbcTemplate.update("DELETE FROM Alimentacao WHERE id_alimentacao = ?", id);
    }
}
