package com.haras.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/**
 * Consultas agregadas (COUNT/SUM) para o dashboard. Sem projeção de linha —
 * cada método devolve um único escalar, por isso fica fora do padrão SELECT_BASE/mapRow.
 */
@Repository
public class DashboardRepository {

    // Abaixo deste valor, o item de estoque entra no alerta de "baixo estoque" do gerente.
    private static final double LIMIAR_ESTOQUE_BAIXO = 10.0;

    private final JdbcTemplate jdbcTemplate;

    public DashboardRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private long count(String sql, Object... args) {
        Long result = jdbcTemplate.queryForObject(sql, Long.class, args);
        return result != null ? result : 0L;
    }

    // ---------- GERENTE (visão geral do haras) ----------

    public long totalPessoas() {
        return count("SELECT COUNT(*) FROM Pessoa");
    }

    public long totalEquinos() {
        return count("SELECT COUNT(*) FROM Equino");
    }

    public long totalColaboradores() {
        return count("SELECT COUNT(*) FROM Colaborador");
    }

    public long totalProprietarios() {
        return count("SELECT COUNT(*) FROM Proprietario");
    }

    public long contratosAtivos() {
        return count("SELECT COUNT(*) FROM Contrato WHERE data_fim IS NULL OR data_fim >= CURDATE()");
    }

    public long itensEstoqueBaixo() {
        return count("SELECT COUNT(*) FROM ItemEstoque WHERE quantidade_atual < ?", LIMIAR_ESTOQUE_BAIXO);
    }

    public long movimentacoesUltimos30Dias() {
        return count("SELECT COUNT(*) FROM Movimentacao WHERE data_hora >= DATE_SUB(NOW(), INTERVAL 30 DAY)");
    }

    public long limpezasUltimos30Dias() {
        return count("SELECT COUNT(*) FROM Limpeza WHERE data_hora >= DATE_SUB(NOW(), INTERVAL 30 DAY)");
    }

    public long atendimentosUltimos30Dias() {
        return count("SELECT COUNT(*) FROM Atendimento WHERE data_hora >= DATE_SUB(NOW(), INTERVAL 30 DAY)");
    }

    // ---------- MEDICO_VETERINARIO (visão do próprio veterinário) ----------

    public long totalAtendimentosDoVeterinario(int idPessoa) {
        return count("SELECT COUNT(*) FROM Atendimento WHERE id_pessoa = ?", idPessoa);
    }

    public long equinosAtendidosDistintosDoVeterinario(int idPessoa) {
        return count("SELECT COUNT(DISTINCT id_equino) FROM Atendimento WHERE id_pessoa = ?", idPessoa);
    }

    public long atendimentosUltimos30DiasDoVeterinario(int idPessoa) {
        return count("""
                SELECT COUNT(*) FROM Atendimento
                WHERE id_pessoa = ? AND data_hora >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                """, idPessoa);
    }

    // ---------- TRATADOR ----------

    public long totalLimpezasDoTratador(int idPessoa) {
        return count("SELECT COUNT(*) FROM Tratador_has_Limpeza WHERE id_pessoa = ?", idPessoa);
    }

    public long equinosTratadosDistintosDoTratador(int idPessoa) {
        return count("""
                SELECT COUNT(DISTINCT le.id_equino)
                FROM Tratador_has_Limpeza tl
                JOIN Limpeza_has_Equino le ON le.id_limpeza = tl.id_limpeza
                WHERE tl.id_pessoa = ?
                """, idPessoa);
    }

    // ---------- TREINADOR ----------

    public long totalTreinosDoTreinador(int idPessoa) {
        return count("SELECT COUNT(*) FROM Treino WHERE id_pessoa = ?", idPessoa);
    }

    public long equinosTreinadosDistintosDoTreinador(int idPessoa) {
        return count("SELECT COUNT(DISTINCT id_equino) FROM Treino WHERE id_pessoa = ?", idPessoa);
    }

    public Double desempenhoMedioDoTreinador(int idPessoa) {
        return jdbcTemplate.queryForObject(
                "SELECT AVG(desempenho) FROM Treino WHERE id_pessoa = ? AND desempenho IS NOT NULL",
                Double.class, idPessoa);
    }

    // ---------- COMPETIDOR ----------

    public long totalParticipacoesDoCompetidor(int idPessoa) {
        return count("SELECT COUNT(*) FROM Senha WHERE id_pessoa = ?", idPessoa);
    }

    public long totalResultadosDoCompetidor(int idPessoa) {
        return count("""
                SELECT COUNT(*) FROM Resultado r
                JOIN Senha s ON s.id_senha = r.id_senha
                WHERE s.id_pessoa = ?
                """, idPessoa);
    }

    public double premiacaoTotalDoCompetidor(int idPessoa) {
        Double total = jdbcTemplate.queryForObject("""
                SELECT COALESCE(SUM(r.valor_premiacao), 0) FROM Resultado r
                JOIN Senha s ON s.id_senha = r.id_senha
                WHERE s.id_pessoa = ?
                """, Double.class, idPessoa);
        return total != null ? total : 0.0;
    }

    // ---------- PROPRIETARIO ----------

    public long totalEquinosDoProprietario(int idPessoa) {
        return count("SELECT COUNT(*) FROM Proprietario_has_Equino WHERE id_pessoa = ?", idPessoa);
    }
}
