import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { type Competidor, competidoresApi } from "../api/competidores";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function CompetidoresListPage() {
  const [competidores, setCompetidores] = useState<Competidor[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();

  function carregar() {
    setError(null);
    competidoresApi
      .listar()
      .then(setCompetidores)
      .catch((err: ApiError) => setError(err.message));
  }

  useEffect(() => {
    carregar();
  }, []);

  async function excluir(competidor: Competidor) {
    if (!confirm(`Remover ${competidor.nomePessoa} do quadro de competidores?`)) return;
    try {
      await competidoresApi.excluir(competidor.idPessoa);
      carregar();
      notifySuccess("Competidor removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Competidores</h1>
          <span className="page-header__subtitle">Cavaleiros/amazonas que montam os equinos em provas</span>
        </div>
        <Button onClick={() => navigate("/competidores/novo")}>+ Novo competidor</Button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <Card>
        {competidores === null ? (
          <p>Carregando...</p>
        ) : competidores.length === 0 ? (
          <div className="empty-state">Nenhum competidor cadastrado ainda.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {competidores.map((competidor) => (
                <tr key={competidor.idPessoa}>
                  <td>{competidor.nomePessoa}</td>
                  <td>{competidor.emailPessoa}</td>
                  <td>
                    <div className="table__actions">
                      <Button variant="danger" size="sm" onClick={() => excluir(competidor)}>
                        Excluir
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  );
}
