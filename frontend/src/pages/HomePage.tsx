import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { ROLE_LABELS } from "../auth/roleLabels";
import { Card } from "../components/ui/Card";
import { dashboardApi, type DashboardResponse } from "../api/dashboard";
import { ApiError } from "../api/http";

interface StatTile {
  label: string;
  value: string | number;
}

function StatSection({ title, tiles }: { title: string; tiles: StatTile[] }) {
  return (
    <Card>
      <h2>{title}</h2>
      <div className="stat-grid">
        {tiles.map((tile) => (
          <div className="stat-tile" key={tile.label}>
            <span className="stat-tile__value">{tile.value}</span>
            <span className="stat-tile__label">{tile.label}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function formatMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function HomePage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const papeis = (user?.roles ?? []).map((r) => ROLE_LABELS[r] ?? r);

  useEffect(() => {
    dashboardApi
      .buscar()
      .then(setDashboard)
      .catch((err: ApiError) => setError(err.message));
  }, []);

  const nenhumPainel =
    dashboard !== null &&
    !dashboard.gerente &&
    !dashboard.veterinario &&
    !dashboard.tratador &&
    !dashboard.treinador &&
    !dashboard.competidor &&
    !dashboard.proprietario;

  return (
    <>
      <div className="dashboard-hero">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <div className="page-header__title">
            <h1>Bem-vindo, {user?.nome || user?.email}</h1>
            <span className="page-header__subtitle">
              {papeis.length > 0 ? papeis.join(", ") : "sem papel adicional"}
            </span>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {dashboard === null && !error ? (
        <Card>
          <p>Carregando...</p>
        </Card>
      ) : (
        <div className="dashboard-sections">
          {dashboard?.gerente && (
            <StatSection
              title="Visão geral do haras"
              tiles={[
                { label: "Pessoas cadastradas", value: dashboard.gerente.totalPessoas },
                { label: "Equinos", value: dashboard.gerente.totalEquinos },
                { label: "Colaboradores", value: dashboard.gerente.totalColaboradores },
                { label: "Proprietários", value: dashboard.gerente.totalProprietarios },
                { label: "Contratos ativos", value: dashboard.gerente.contratosAtivos },
                { label: "Itens com estoque baixo", value: dashboard.gerente.itensEstoqueBaixo },
                { label: "Movimentações (30d)", value: dashboard.gerente.movimentacoesUltimos30Dias },
                { label: "Limpezas (30d)", value: dashboard.gerente.limpezasUltimos30Dias },
                { label: "Atendimentos (30d)", value: dashboard.gerente.atendimentosUltimos30Dias },
              ]}
            />
          )}

          {dashboard?.veterinario && (
            <StatSection
              title="Seus atendimentos"
              tiles={[
                { label: "Atendimentos realizados", value: dashboard.veterinario.totalAtendimentos },
                { label: "Equinos atendidos", value: dashboard.veterinario.equinosAtendidosDistintos },
                { label: "Atendimentos (30d)", value: dashboard.veterinario.atendimentosUltimos30Dias },
              ]}
            />
          )}

          {dashboard?.tratador && (
            <StatSection
              title="Seu trabalho de tratador"
              tiles={[
                { label: "Limpezas registradas", value: dashboard.tratador.totalLimpezas },
                { label: "Equinos cuidados", value: dashboard.tratador.equinosTratadosDistintos },
              ]}
            />
          )}

          {dashboard?.treinador && (
            <StatSection
              title="Seus treinos"
              tiles={[
                { label: "Treinos ministrados", value: dashboard.treinador.totalTreinos },
                { label: "Equinos treinados", value: dashboard.treinador.equinosTreinadosDistintos },
                {
                  label: "Desempenho médio",
                  value: dashboard.treinador.desempenhoMedio != null ? dashboard.treinador.desempenhoMedio.toFixed(1) : "—",
                },
              ]}
            />
          )}

          {dashboard?.competidor && (
            <StatSection
              title="Suas competições"
              tiles={[
                { label: "Participações", value: dashboard.competidor.totalParticipacoes },
                { label: "Resultados", value: dashboard.competidor.totalResultados },
                { label: "Premiação total", value: formatMoeda(dashboard.competidor.premiacaoTotal) },
              ]}
            />
          )}

          {dashboard?.proprietario && (
            <StatSection
              title="Seus equinos"
              tiles={[{ label: "Equinos próprios", value: dashboard.proprietario.totalEquinosProprios }]}
            />
          )}

          {nenhumPainel && (
            <Card>
              <div className="empty-state">
                Nenhum painel disponível para o seu perfil ainda. Use os menus no topo para navegar.
              </div>
            </Card>
          )}
        </div>
      )}
    </>
  );
}
