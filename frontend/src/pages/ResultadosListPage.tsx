import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { type Resultado, resultadosApi } from "../api/resultados";
import { ApiError } from "../api/http";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function ResultadosListPage() {
  const [resultados, setResultados] = useState<Resultado[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { hasAnyRole } = useAuth();
  const { notifySuccess, notifyError } = useFeedback();

  const podeGerenciar = hasAnyRole(["GERENTE", "COMPETIDOR"]);

  function carregar() {
    setError(null);
    resultadosApi
      .listar()
      .then(setResultados)
      .catch((err: ApiError) => setError(err.message));
  }

  useEffect(() => {
    carregar();
  }, []);

  async function excluir(resultado: Resultado) {
    if (!confirm(`Excluir o resultado de ${resultado.nomeCompetidor} (${resultado.colocacao}º lugar)?`)) return;
    try {
      await resultadosApi.excluir(resultado.idResultado);
      carregar();
      notifySuccess("Resultado removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Resultados</h1>
          <span className="page-header__subtitle">Colocações e premiações das inscrições</span>
        </div>
        {podeGerenciar && <Button onClick={() => navigate("/resultados/novo")}>+ Novo resultado</Button>}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <Card>
        {resultados === null ? (
          <p>Carregando...</p>
        ) : resultados.length === 0 ? (
          <div className="empty-state">Nenhum resultado registrado ainda.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Colocação</th>
                  <th>Competidor</th>
                  <th>Equino</th>
                  <th>Competição</th>
                  <th>Categoria</th>
                  <th>Nº Senha</th>
                  <th>Premiação</th>
                  {podeGerenciar && <th></th>}
                </tr>
              </thead>
              <tbody>
                {resultados.map((r) => (
                  <tr key={r.idResultado}>
                    <td>{r.colocacao}º</td>
                    <td>{r.nomeCompetidor}</td>
                    <td>{r.nomeEquino}</td>
                    <td>{r.nomeCompeticao}</td>
                    <td>{r.nomeCategoria}</td>
                    <td>{r.numero}</td>
                    <td>{r.valorPremiacao != null ? `R$ ${r.valorPremiacao.toFixed(2)}` : "—"}</td>
                    {podeGerenciar && (
                      <td>
                        <div className="table__actions">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => navigate(`/resultados/${r.idResultado}/editar`)}
                          >
                            Editar
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => excluir(r)}>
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
