package com.haras.repository;

import com.haras.model.Resultado;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Types;
import java.util.List;
import java.util.Optional;

@Repository
public class ResultadoRepository {

    private static final String SELECT_BASE = """
            SELECT r.id_resultado, r.valor_premiacao, r.colocacao, r.id_senha,
                   s.numero, p.nome AS nome_competidor, c.nome AS nome_competicao,
                   cat.nome AS nome_categoria, eq.nome AS nome_equino
            FROM Resultado r
            JOIN Senha s ON s.id_senha = r.id_senha
            JOIN Pessoa p ON p.id_pessoa = s.id_pessoa
            JOIN Competicao c ON c.id_competicao = s.id_competicao
            JOIN Categoria cat ON cat.id_categoria = s.id_categoria
            JOIN Equino eq ON eq.id_equino = s.id_equino
            """;

    private final JdbcTemplate jdbcTemplate;

    public ResultadoRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public record ResultadoRow(
            Integer idResultado, Double valorPremiacao, Integer colocacao, Integer idSenha,
            Integer numero, String nomeCompetidor, String nomeCompeticao,
            String nomeCategoria, String nomeEquino) {}

    private static ResultadoRow mapRow(ResultSet rs, int rowNum) throws SQLException {
        Object premiacao = rs.getObject("valor_premiacao");
        return new ResultadoRow(
                rs.getInt("id_resultado"),
                premiacao == null ? null : ((Number) premiacao).doubleValue(),
                rs.getInt("colocacao"),
                rs.getInt("id_senha"),
                rs.getInt("numero"),
                rs.getString("nome_competidor"),
                rs.getString("nome_competicao"),
                rs.getString("nome_categoria"),
                rs.getString("nome_equino"));
    }

    public List<ResultadoRow> findAll() {
        return jdbcTemplate.query(SELECT_BASE + " ORDER BY r.colocacao", ResultadoRepository::mapRow);
    }

    public Optional<ResultadoRow> findById(int id) {
        return jdbcTemplate.query(SELECT_BASE + " WHERE r.id_resultado = ?", ResultadoRepository::mapRow, id)
                .stream().findFirst();
    }

    public int insert(Resultado resultado) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO Resultado (valor_premiacao, colocacao, id_senha) VALUES (?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            if (resultado.valorPremiacao() == null) {
                ps.setNull(1, Types.DOUBLE);
            } else {
                ps.setDouble(1, resultado.valorPremiacao());
            }
            ps.setInt(2, resultado.colocacao());
            ps.setInt(3, resultado.idSenha());
            return ps;
        }, keyHolder);
        return keyHolder.getKey().intValue();
    }

    public void update(int id, Resultado resultado) {
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "UPDATE Resultado SET valor_premiacao = ?, colocacao = ?, id_senha = ? WHERE id_resultado = ?");
            if (resultado.valorPremiacao() == null) {
                ps.setNull(1, Types.DOUBLE);
            } else {
                ps.setDouble(1, resultado.valorPremiacao());
            }
            ps.setInt(2, resultado.colocacao());
            ps.setInt(3, resultado.idSenha());
            ps.setInt(4, id);
            return ps;
        });
    }

    public void delete(int id) {
        jdbcTemplate.update("DELETE FROM Resultado WHERE id_resultado = ?", id);
    }
}
