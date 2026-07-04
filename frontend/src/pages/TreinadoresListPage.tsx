import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { type Treinador, treinadoresApi } from "../api/treinadores";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function TreinadoresListPage() {
  const [treinadores, setTreinadores] = useState<Treinador[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();

  function carregar() {
    setError(null);
    treinadoresApi
      .listar()
      .then(setTreinadores)
      .catch((err: ApiError) => setError(err.message));
  }

  useEffect(() => {
    carregar();
  }, []);

  async function excluir(treinador: Treinador) {
    if (!confirm(`Remover ${treinador.nomePessoa} do quadro de treinadores?`)) return;
    try {
      await treinadoresApi.excluir(treinador.idPessoa);
      carregar();
      notifySuccess("Treinador removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Treinadores</h1>
          <span className="page-header__subtitle">Colaboradores responsáveis pelos treinos dos equinos</span>
        </div>
        <Button onClick={() => navigate("/treinadores/novo")}>+ Novo treinador</Button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <Card>
        {treinadores === null ? (
          <p>Carregando...</p>
        ) : treinadores.length === 0 ? (
          <div className="empty-state">Nenhum treinador cadastrado ainda.</div>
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
              {treinadores.map((treinador) => (
                <tr key={treinador.idPessoa}>
                  <td>{treinador.nomePessoa}</td>
                  <td>{treinador.emailPessoa}</td>
                  <td>
                    <div className="table__actions">
                      <Button variant="danger" size="sm" onClick={() => excluir(treinador)}>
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
