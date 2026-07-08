package com.haras.repository;

import com.haras.model.ItemEstoque;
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
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class ItemEstoqueRepository {

    private static final String SELECT_BASE = """
            SELECT ie.id_item_estoque, ie.nome, ie.unidade_medida, ie.data_validade, ie.quantidade_atual, ie.conteudo,
                   CASE WHEN m.id_item_estoque IS NOT NULL THEN 'MEDICAMENTO'
                        WHEN a.id_item_estoque IS NOT NULL THEN 'ALIMENTO'
                        ELSE NULL END AS tipo
            FROM ItemEstoque ie
            LEFT JOIN Medicamento m ON m.id_item_estoque = ie.id_item_estoque
            LEFT JOIN Alimento a ON a.id_item_estoque = ie.id_item_estoque
            """;

    private final JdbcTemplate jdbcTemplate;

    public ItemEstoqueRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public record ItemEstoqueRow(
            Integer idItemEstoque, String nome, String unidadeMedida,
            LocalDate dataValidade, Double quantidadeAtual, String tipo, Double conteudo) {
    }

    private static ItemEstoqueRow mapRow(ResultSet rs, int rowNum) throws SQLException {
        return new ItemEstoqueRow(
                rs.getInt("id_item_estoque"),
                rs.getString("nome"),
                rs.getString("unidade_medida"),
                rs.getDate("data_validade").toLocalDate(),
                rs.getDouble("quantidade_atual"),
                rs.getString("tipo"),
                rs.getDouble("conteudo"));
    }

    public List<ItemEstoqueRow> findAll() {
        return jdbcTemplate.query(SELECT_BASE + " ORDER BY ie.nome", ItemEstoqueRepository::mapRow);
    }

    public List<ItemEstoqueRow> findAllFiltered(String busca) {
        StringBuilder sql = new StringBuilder(SELECT_BASE);
        List<Object> params = new ArrayList<>();
        if (busca != null && !busca.isBlank()) {
            sql.append(
                    " WHERE (LOWER(ie.nome) LIKE ? OR LOWER(CASE WHEN m.id_item_estoque IS NOT NULL THEN 'MEDICAMENTO' WHEN a.id_item_estoque IS NOT NULL THEN 'ALIMENTO' ELSE NULL END) LIKE ?)");
            String likeTerm = "%" + busca.toLowerCase() + "%";
            params.add(likeTerm);
            params.add(likeTerm);
        }
        sql.append(" ORDER BY ie.nome");
        return jdbcTemplate.query(sql.toString(), ItemEstoqueRepository::mapRow, params.toArray());
    }

    public Optional<ItemEstoqueRow> findById(int id) {
        return jdbcTemplate.query(SELECT_BASE + " WHERE ie.id_item_estoque = ?", ItemEstoqueRepository::mapRow, id)
                .stream().findFirst();
    }

    public int insert(ItemEstoque item) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO ItemEstoque (nome, unidade_medida, data_validade, quantidade_atual, conteudo) VALUES (?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, item.nome());
            ps.setString(2, item.unidadeMedida());
            ps.setDate(3, Date.valueOf(item.dataValidade()));
            ps.setDouble(4, item.quantidadeAtual());
            ps.setDouble(5, item.conteudo());
            return ps;
        }, keyHolder);
        return keyHolder.getKey().intValue();
    }

    public void update(int id, ItemEstoque item) {
        jdbcTemplate.update(
                "UPDATE ItemEstoque SET nome = ?, unidade_medida = ?, data_validade = ?, conteudo = ? WHERE id_item_estoque = ?",
                item.nome(), item.unidadeMedida(), Date.valueOf(item.dataValidade()), item.conteudo(), id);
    }

    public void atualizarQuantidade(int id, double novaQuantidade) {
        jdbcTemplate.update(
                "UPDATE ItemEstoque SET quantidade_atual = ? WHERE id_item_estoque = ?", novaQuantidade, id);
    }

    public void delete(int id) {
        jdbcTemplate.update("DELETE FROM ItemEstoque WHERE id_item_estoque = ?", id);
    }
}
