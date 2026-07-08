package com.haras.repository;

import com.haras.model.Treino;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.sql.Types;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public class TreinoRepository {

    private static final String SELECT_BASE = """
            SELECT tr.id_treino, tr.status, tr.observacoes, tr.data_hora_inicio, tr.data_hora_fim,
                   tr.desempenho, tr.id_equino, tr.id_pessoa,
                   eq.nome AS nome_equino, p.nome AS nome_treinador
            FROM Treino tr
            JOIN Equino eq ON eq.id_equino = tr.id_equino
            JOIN Pessoa p ON p.id_pessoa = tr.id_pessoa
            """;

    private final JdbcTemplate jdbcTemplate;

    public TreinoRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public record TreinoRow(
            Integer idTreino, String status, String observacoes, LocalDateTime dataHoraInicio,
            LocalDateTime dataHoraFim, Double desempenho, Integer idEquino, String nomeEquino,
            Integer idPessoa, String nomeTreinador) {
    }

    private static TreinoRow mapRow(ResultSet rs, int rowNum) throws SQLException {
        Timestamp fim = rs.getTimestamp("data_hora_fim");
        Object desempenho = rs.getObject("desempenho");
        return new TreinoRow(
                rs.getInt("id_treino"),
                rs.getString("status"),
                rs.getString("observacoes"),
                rs.getTimestamp("data_hora_inicio").toLocalDateTime(),
                fim == null ? null : fim.toLocalDateTime(),
                desempenho == null ? null : ((Number) desempenho).doubleValue(),
                rs.getInt("id_equino"),
                rs.getString("nome_equino"),
                rs.getInt("id_pessoa"),
                rs.getString("nome_treinador"));
    }

    public List<TreinoRow> findAll() {
        return jdbcTemplate.query(SELECT_BASE + " ORDER BY tr.data_hora_inicio DESC", TreinoRepository::mapRow);
    }

    public List<TreinoRow> findAllFiltered(String busca, String status) {
        StringBuilder sql = new StringBuilder(SELECT_BASE);
        List<Object> params = new java.util.ArrayList<>();
        boolean hasWhere = false;

        if (busca != null && !busca.isBlank()) {
            sql.append(" WHERE (LOWER(eq.nome) LIKE ? OR LOWER(p.nome) LIKE ?)");
            String likeTerm = "%" + busca.toLowerCase() + "%";
            params.add(likeTerm);
            params.add(likeTerm);
            hasWhere = true;
        }

        if (status != null && !status.isBlank()) {
            sql.append(hasWhere ? " AND " : " WHERE ");
            sql.append("tr.status = ?");
            params.add(status);
        }

        sql.append(" ORDER BY tr.data_hora_inicio DESC");
        return jdbcTemplate.query(sql.toString(), TreinoRepository::mapRow, params.toArray());
    }

    public Optional<TreinoRow> findById(int id) {
        return jdbcTemplate.query(SELECT_BASE + " WHERE tr.id_treino = ?", TreinoRepository::mapRow, id)
                .stream().findFirst();
    }

    public int insert(Treino treino) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO Treino (status, observacoes, data_hora_inicio, data_hora_fim, desempenho, "
                            + "id_equino, id_pessoa) VALUES (?, ?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            bindComuns(ps, treino);
            return ps;
        }, keyHolder);
        return keyHolder.getKey().intValue();
    }

    public void update(int id, Treino treino) {
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "UPDATE Treino SET status = ?, observacoes = ?, data_hora_inicio = ?, data_hora_fim = ?, "
                            + "desempenho = ?, id_equino = ?, id_pessoa = ? WHERE id_treino = ?");
            bindComuns(ps, treino);
            ps.setInt(8, id);
            return ps;
        });
    }

    private static void bindComuns(PreparedStatement ps, Treino treino) throws SQLException {
        ps.setString(1, treino.status());
        if (treino.observacoes() == null) {
            ps.setNull(2, Types.VARCHAR);
        } else {
            ps.setString(2, treino.observacoes());
        }
        ps.setTimestamp(3, Timestamp.valueOf(treino.dataHoraInicio()));
        if (treino.dataHoraFim() == null) {
            ps.setNull(4, Types.TIMESTAMP);
        } else {
            ps.setTimestamp(4, Timestamp.valueOf(treino.dataHoraFim()));
        }
        if (treino.desempenho() == null) {
            ps.setNull(5, Types.DOUBLE);
        } else {
            ps.setDouble(5, treino.desempenho());
        }
        ps.setInt(6, treino.idEquino());
        ps.setInt(7, treino.idPessoa());
    }

    public void delete(int id) {
        jdbcTemplate.update("DELETE FROM Treino WHERE id_treino = ?", id);
    }
}
