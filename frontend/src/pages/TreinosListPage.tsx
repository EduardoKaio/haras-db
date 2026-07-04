import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { type Treino, treinosApi } from "../api/treinos";
import { ApiError } from "../api/http";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

function formatarDataHora(iso: string | null): string {
  if (!iso) return "—";
  const data = new Date(iso);
  return Number.isNaN(data.getTime()) ? iso : data.toLocaleString("pt-BR");
}

export function TreinosListPage() {
  const [treinos, setTreinos] = useState<Treino[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { hasAnyRole } = useAuth();
  const { notifySuccess, notifyError } = useFeedback();

  const podeGerenciar = hasAnyRole(["GERENTE", "TREINADOR"]);

  function carregar() {
    setError(null);
    treinosApi
      .listar()
      .then(setTreinos)
      .catch((err: ApiError) => setError(err.message));
  }

  useEffect(() => {
    carregar();
  }, []);

  async function excluir(treino: Treino) {
    if (!confirm(`Excluir o treino de ${treino.nomeEquino} em ${formatarDataHora(treino.dataHoraInicio)}?`)) {
      return;
    }
    try {
      await treinosApi.excluir(treino.idTreino);
      carregar();
      notifySuccess("Treino removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Treinos</h1>
          <span className="page-header__subtitle">Sessões de treino dos equinos, com status e desempenho</span>
        </div>
        {podeGerenciar && <Button onClick={() => navigate("/treinos/novo")}>+ Novo treino</Button>}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <Card>
        {treinos === null ? (
          <p>Carregando...</p>
        ) : treinos.length === 0 ? (
          <div className="empty-state">Nenhum treino registrado ainda.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Equino</th>
                  <th>Treinador</th>
                  <th>Início</th>
                  <th>Fim</th>
                  <th>Status</th>
                  <th>Desempenho</th>
                  {podeGerenciar && <th></th>}
                </tr>
              </thead>
              <tbody>
                {treinos.map((treino) => (
                  <tr key={treino.idTreino}>
                    <td>{treino.nomeEquino}</td>
                    <td>{treino.nomeTreinador}</td>
                    <td>{formatarDataHora(treino.dataHoraInicio)}</td>
                    <td>{formatarDataHora(treino.dataHoraFim)}</td>
                    <td>{treino.status}</td>
                    <td>{treino.desempenho ?? "—"}</td>
                    {podeGerenciar && (
                      <td>
                        <div className="table__actions">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => navigate(`/treinos/${treino.idTreino}/editar`)}
                          >
                            Editar
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => excluir(treino)}>
                            Excluir
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
