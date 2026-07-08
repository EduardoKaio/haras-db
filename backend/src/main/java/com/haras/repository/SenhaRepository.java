package com.haras.repository;

import com.haras.model.Senha;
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
public class SenhaRepository {

    private static final String SELECT_BASE = """
            SELECT s.id_senha, s.valor, s.numero, s.id_pessoa, s.id_competicao, s.id_categoria, s.id_equino,
                   p.nome AS nome_competidor, c.nome AS nome_competicao,
                   cat.nome AS nome_categoria, eq.nome AS nome_equino
            FROM Senha s
            JOIN Pessoa p ON p.id_pessoa = s.id_pessoa
            JOIN Competicao c ON c.id_competicao = s.id_competicao
            JOIN Categoria cat ON cat.id_categoria = s.id_categoria
            JOIN Equino eq ON eq.id_equino = s.id_equino
            """;

    private final JdbcTemplate jdbcTemplate;

    public SenhaRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public record SenhaRow(
            Integer idSenha, Double valor, Integer numero,
            Integer idPessoa, String nomeCompetidor,
            Integer idCompeticao, String nomeCompeticao,
            Integer idCategoria, String nomeCategoria,
            Integer idEquino, String nomeEquino) {
    }

    private static SenhaRow mapRow(ResultSet rs, int rowNum) throws SQLException {
        Object valor = rs.getObject("valor");
        return new SenhaRow(
                rs.getInt("id_senha"),
                valor == null ? null : ((Number) valor).doubleValue(),
                rs.getInt("numero"),
                rs.getInt("id_pessoa"), rs.getString("nome_competidor"),
                rs.getInt("id_competicao"), rs.getString("nome_competicao"),
                rs.getInt("id_categoria"), rs.getString("nome_categoria"),
                rs.getInt("id_equino"), rs.getString("nome_equino"));
    }

    public List<SenhaRow> findAll() {
        return jdbcTemplate.query(SELECT_BASE + " ORDER BY c.data_inicio DESC, s.numero", SenhaRepository::mapRow);
    }

    public Optional<SenhaRow> findById(int id) {
        return jdbcTemplate.query(SELECT_BASE + " WHERE s.id_senha = ?", SenhaRepository::mapRow, id)
                .stream().findFirst();
    }

    public int insert(Senha senha) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO Senha (valor, numero, id_pessoa, id_competicao, id_categoria, id_equino) "
                            + "VALUES (?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            if (senha.valor() == null) {
                ps.setNull(1, Types.DOUBLE);
            } else {
                ps.setDouble(1, senha.valor());
            }
            ps.setInt(2, senha.numero());
            ps.setInt(3, senha.idPessoa());
            ps.setInt(4, senha.idCompeticao());
            ps.setInt(5, senha.idCategoria());
            ps.setInt(6, senha.idEquino());
            return ps;
        }, keyHolder);
        return keyHolder.getKey().intValue();
    }

    public void update(int id, Senha senha) {
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "UPDATE Senha SET valor = ?, numero = ?, id_pessoa = ?, id_competicao = ?, "
                            + "id_categoria = ?, id_equino = ? WHERE id_senha = ?");
            if (senha.valor() == null) {
                ps.setNull(1, Types.DOUBLE);
            } else {
                ps.setDouble(1, senha.valor());
            }
            ps.setInt(2, senha.numero());
            ps.setInt(3, senha.idPessoa());
            ps.setInt(4, senha.idCompeticao());
            ps.setInt(5, senha.idCategoria());
            ps.setInt(6, senha.idEquino());
            ps.setInt(7, id);
            return ps;
        });
    }

    public void delete(int id) {
        jdbcTemplate.update("DELETE FROM Senha WHERE id_senha = ?", id);
    }
}
