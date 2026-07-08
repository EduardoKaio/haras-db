package com.haras.repository;

import com.haras.model.Atendimento;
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
import java.util.List;
import java.util.Optional;

@Repository
public class AtendimentoRepository {

    private static final String SELECT_BASE = """
            SELECT a.id_atendimento, a.valor, a.data_hora, a.diagnostico, a.motivo,
                   a.id_pessoa, a.id_equino, p.nome AS nome_veterinario, eq.nome AS nome_equino
            FROM Atendimento a
            JOIN Pessoa p ON p.id_pessoa = a.id_pessoa
            JOIN Equino eq ON eq.id_equino = a.id_equino
            """;

    private final JdbcTemplate jdbcTemplate;

    public AtendimentoRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public record AtendimentoRow(
            Integer idAtendimento, Double valor, LocalDateTime dataHora, String diagnostico, String motivo,
            Integer idPessoa, String nomeVeterinario, Integer idEquino, String nomeEquino) {
    }

    public record MedicamentoAplicadoRow(
            Integer idItemEstoque, String nome, String unidadeMedida, Double dosagem) {
    }

    private static AtendimentoRow mapRow(ResultSet rs, int rowNum) throws SQLException {
        return new AtendimentoRow(
                rs.getInt("id_atendimento"),
                rs.getDouble("valor"),
                rs.getTimestamp("data_hora").toLocalDateTime(),
                rs.getString("diagnostico"),
                rs.getString("motivo"),
                rs.getInt("id_pessoa"),
                rs.getString("nome_veterinario"),
                rs.getInt("id_equino"),
                rs.getString("nome_equino"));
    }

    // ---- Atendimento ----

    public List<AtendimentoRow> findAll() {
        return jdbcTemplate.query(SELECT_BASE + " ORDER BY a.data_hora DESC", AtendimentoRepository::mapRow);
    }

    public List<AtendimentoRow> findAllFiltered(String busca, Double valorMin, Double valorMax) {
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

        if (valorMin != null) {
            sql.append(hasWhere ? " AND " : " WHERE ");
            sql.append("a.valor >= ?");
            params.add(valorMin);
            hasWhere = true;
        }

        if (valorMax != null) {
            sql.append(hasWhere ? " AND " : " WHERE ");
            sql.append("a.valor <= ?");
            params.add(valorMax);
        }

        sql.append(" ORDER BY a.data_hora DESC");
        return jdbcTemplate.query(sql.toString(), AtendimentoRepository::mapRow, params.toArray());
    }

    public Optional<AtendimentoRow> findById(int id) {
        return jdbcTemplate.query(SELECT_BASE + " WHERE a.id_atendimento = ?", AtendimentoRepository::mapRow, id)
                .stream().findFirst();
    }

    public int insert(Atendimento atendimento) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO Atendimento (valor, data_hora, diagnostico, motivo, id_pessoa, id_equino) "
                            + "VALUES (?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setDouble(1, atendimento.valor());
            ps.setTimestamp(2, Timestamp.valueOf(atendimento.dataHora()));
            ps.setString(3, atendimento.diagnostico());
            ps.setString(4, atendimento.motivo());
            ps.setInt(5, atendimento.idPessoa());
            ps.setInt(6, atendimento.idEquino());
            return ps;
        }, keyHolder);
        return keyHolder.getKey().intValue();
    }

    public void update(int id, Atendimento atendimento) {
        jdbcTemplate.update(
                "UPDATE Atendimento SET valor = ?, data_hora = ?, diagnostico = ?, motivo = ?, "
                        + "id_pessoa = ?, id_equino = ? WHERE id_atendimento = ?",
                atendimento.valor(), Timestamp.valueOf(atendimento.dataHora()), atendimento.diagnostico(),
                atendimento.motivo(), atendimento.idPessoa(), atendimento.idEquino(), id);
    }

    public void delete(int id) {
        jdbcTemplate.update("DELETE FROM Atendimento WHERE id_atendimento = ?", id);
    }

    // ---- Tratamento (1:N, texto livre) ----

    public List<String> listarTratamentos(int idAtendimento) {
        return jdbcTemplate.queryForList(
                "SELECT tratamento FROM Tratamento WHERE id_atendimento = ? ORDER BY tratamento",
                String.class, idAtendimento);
    }

    public boolean existsTratamento(int idAtendimento, String tratamento) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM Tratamento WHERE id_atendimento = ? AND tratamento = ?",
                Integer.class, idAtendimento, tratamento);
        return count != null && count > 0;
    }

    public void inserirTratamento(int idAtendimento, String tratamento) {
        jdbcTemplate.update(
                "INSERT INTO Tratamento (id_atendimento, tratamento) VALUES (?, ?)", idAtendimento, tratamento);
    }

    public void removerTratamento(int idAtendimento, String tratamento) {
        jdbcTemplate.update(
                "DELETE FROM Tratamento WHERE id_atendimento = ? AND tratamento = ?", idAtendimento, tratamento);
    }

    public void removerTodosTratamentos(int idAtendimento) {
        jdbcTemplate.update("DELETE FROM Tratamento WHERE id_atendimento = ?", idAtendimento);
    }

    // ---- Atendimento_has_Medicamento (N:N com dosagem) ----

    public List<MedicamentoAplicadoRow> listarMedicamentos(int idAtendimento) {
        return jdbcTemplate.query(
                """
                        SELECT ahm.id_item_estoque, ie.nome, ie.unidade_medida, ahm.dosagem
                        FROM Atendimento_has_Medicamento ahm
                        JOIN ItemEstoque ie ON ie.id_item_estoque = ahm.id_item_estoque
                        WHERE ahm.id_atendimento = ?
                        ORDER BY ie.nome
                        """,
                (rs, rowNum) -> new MedicamentoAplicadoRow(
                        rs.getInt("id_item_estoque"),
                        rs.getString("nome"),
                        rs.getString("unidade_medida"),
                        rs.getDouble("dosagem")),
                idAtendimento);
    }

    public boolean existsMedicamento(int idAtendimento, int idItemEstoque) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM Atendimento_has_Medicamento WHERE id_atendimento = ? AND id_item_estoque = ?",
                Integer.class, idAtendimento, idItemEstoque);
        return count != null && count > 0;
    }

    public Optional<Double> dosagemDoMedicamento(int idAtendimento, int idItemEstoque) {
        return jdbcTemplate.query(
                "SELECT dosagem FROM Atendimento_has_Medicamento WHERE id_atendimento = ? AND id_item_estoque = ?",
                (rs, rowNum) -> rs.getDouble("dosagem"), idAtendimento, idItemEstoque).stream().findFirst();
    }

    public void inserirMedicamento(int idAtendimento, int idItemEstoque, double dosagem) {
        jdbcTemplate.update(
                "INSERT INTO Atendimento_has_Medicamento (id_atendimento, id_item_estoque, dosagem) VALUES (?, ?, ?)",
                idAtendimento, idItemEstoque, dosagem);
    }

    public void removerMedicamento(int idAtendimento, int idItemEstoque) {
        jdbcTemplate.update(
                "DELETE FROM Atendimento_has_Medicamento WHERE id_atendimento = ? AND id_item_estoque = ?",
                idAtendimento, idItemEstoque);
    }
}
