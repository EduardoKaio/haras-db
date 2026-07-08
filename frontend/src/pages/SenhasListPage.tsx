import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { type SenhaInscricao, senhasApi } from "../api/senhas";
import { ApiError } from "../api/http";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function SenhasListPage() {
  const [senhas, setSenhas] = useState<SenhaInscricao[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { hasAnyRole } = useAuth();
  const { notifySuccess, notifyError } = useFeedback();

  const podeGerenciar = hasAnyRole(["GERENTE", "COMPETIDOR"]);

  function carregar() {
    setError(null);
    senhasApi
      .listar()
      .then(setSenhas)
      .catch((err: ApiError) => setError(err.message));
  }

  useEffect(() => {
    carregar();
  }, []);

  async function excluir(senha: SenhaInscricao) {
    if (!confirm(`Excluir a inscrição nº ${senha.numero} de ${senha.nomeCompetidor}?`)) return;
    try {
      await senhasApi.excluir(senha.idSenha);
      carregar();
      notifySuccess("Inscrição removida com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Inscrições (Senhas)</h1>
          <span className="page-header__subtitle">
            Inscrições de competidores em competições, vinculando equino e categoria
          </span>
        </div>
        {podeGerenciar && <Button onClick={() => navigate("/senhas/novo")}>+ Nova inscrição</Button>}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <Card>
        {senhas === null ? (
          <p>Carregando...</p>
        ) : senhas.length === 0 ? (
          <div className="empty-state">Nenhuma inscrição registrada ainda.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Nº</th>
                  <th>Competidor</th>
                  <th>Equino</th>
                  <th>Competição</th>
                  <th>Categoria</th>
                  <th>Valor</th>
                  {podeGerenciar && <th></th>}
                </tr>
              </thead>
              <tbody>
                {senhas.map((s) => (
                  <tr key={s.idSenha}>
                    <td>{s.numero}</td>
                    <td>{s.nomeCompetidor}</td>
                    <td>{s.nomeEquino}</td>
                    <td>{s.nomeCompeticao}</td>
                    <td>{s.nomeCategoria}</td>
                    <td>{s.valor != null ? `R$ ${s.valor.toFixed(2)}` : "—"}</td>
                    {podeGerenciar && (
                      <td>
                        <div className="table__actions">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => navigate(`/senhas/${s.idSenha}/editar`)}
                          >
                            Editar
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => excluir(s)}>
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
