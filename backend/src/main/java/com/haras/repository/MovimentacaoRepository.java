package com.haras.repository;

import com.haras.model.Movimentacao;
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
public class MovimentacaoRepository {

    private static final String SELECT_BASE = """
            SELECT mv.id_movimentacao, mv.valor_unitario, mv.quantidade_movimentada, mv.data_hora,
                   mv.tipo_movimento, mv.motivo_movimento, mv.id_item_estoque, ie.nome AS nome_item_estoque
            FROM Movimentacao mv
            JOIN ItemEstoque ie ON ie.id_item_estoque = mv.id_item_estoque
            """;

    private final JdbcTemplate jdbcTemplate;

    public MovimentacaoRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public record MovimentacaoRow(
            Integer idMovimentacao, Double valorUnitario, Double quantidadeMovimentada,
            LocalDateTime dataHora, String tipoMovimento, String motivoMovimento,
            Integer idItemEstoque, String nomeItemEstoque) {
    }

    private static MovimentacaoRow mapRow(ResultSet rs, int rowNum) throws SQLException {
        return new MovimentacaoRow(
                rs.getInt("id_movimentacao"),
                rs.getDouble("valor_unitario"),
                rs.getDouble("quantidade_movimentada"),
                rs.getTimestamp("data_hora").toLocalDateTime(),
                rs.getString("tipo_movimento"),
                rs.getString("motivo_movimento"),
                rs.getInt("id_item_estoque"),
                rs.getString("nome_item_estoque"));
    }

    public List<MovimentacaoRow> findAll() {
        return jdbcTemplate.query(SELECT_BASE + " ORDER BY mv.data_hora DESC", MovimentacaoRepository::mapRow);
    }

    public List<MovimentacaoRow> findAllFiltered(String busca) {
        StringBuilder sql = new StringBuilder(SELECT_BASE);
        List<Object> params = new ArrayList<>();
        if (busca != null && !busca.isBlank()) {
            sql.append(" WHERE LOWER(mv.tipo_movimento) LIKE ? OR LOWER(ie.nome) LIKE ?");
            String likeTerm = "%" + busca.toLowerCase() + "%";
            params.add(likeTerm);
            params.add(likeTerm);
        }
        sql.append(" ORDER BY mv.data_hora DESC");
        return jdbcTemplate.query(sql.toString(), MovimentacaoRepository::mapRow, params.toArray());
    }

    public Optional<MovimentacaoRow> findById(int id) {
        return jdbcTemplate.query(SELECT_BASE + " WHERE mv.id_movimentacao = ?", MovimentacaoRepository::mapRow, id)
                .stream().findFirst();
    }

    public int insert(Movimentacao movimentacao) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    """
                            INSERT INTO Movimentacao
                                (valor_unitario, quantidade_movimentada, data_hora, tipo_movimento, motivo_movimento, id_item_estoque)
                            VALUES (?, ?, ?, ?, ?, ?)
                            """,
                    Statement.RETURN_GENERATED_KEYS);
            ps.setDouble(1, movimentacao.valorUnitario());
            ps.setDouble(2, movimentacao.quantidadeMovimentada());
            ps.setTimestamp(3, Timestamp.valueOf(movimentacao.dataHora()));
            ps.setString(4, movimentacao.tipoMovimento());
            ps.setString(5, movimentacao.motivoMovimento());
            ps.setInt(6, movimentacao.idItemEstoque());
            return ps;
        }, keyHolder);
        return keyHolder.getKey().intValue();
    }

    public void delete(int id) {
        jdbcTemplate.update("DELETE FROM Movimentacao WHERE id_movimentacao = ?", id);
    }
}
