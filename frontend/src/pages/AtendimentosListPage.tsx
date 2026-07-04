import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { type Atendimento, atendimentosApi } from "../api/atendimentos";
import { ApiError } from "../api/http";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

function formatarDataHora(iso: string): string {
  const data = new Date(iso);
  return Number.isNaN(data.getTime()) ? iso : data.toLocaleString("pt-BR");
}

function formatarValor(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function AtendimentosListPage() {
  const [atendimentos, setAtendimentos] = useState<Atendimento[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { hasAnyRole } = useAuth();
  const { notifySuccess, notifyError } = useFeedback();

  const podeGerenciar = hasAnyRole(["GERENTE", "VETERINARIO"]);

  function carregar() {
    setError(null);
    atendimentosApi
      .listar()
      .then(setAtendimentos)
      .catch((err: ApiError) => setError(err.message));
  }

  useEffect(() => {
    carregar();
  }, []);

  async function excluir(atendimento: Atendimento) {
    if (!confirm(`Excluir o atendimento de ${atendimento.nomeEquino} em ${formatarDataHora(atendimento.dataHora)}?`)) {
      return;
    }
    try {
      await atendimentosApi.excluir(atendimento.idAtendimento);
      carregar();
      notifySuccess("Atendimento removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Atendimentos</h1>
          <span className="page-header__subtitle">Consultas veterinárias, tratamentos e medicamentos aplicados</span>
        </div>
        {podeGerenciar && <Button onClick={() => navigate("/atendimentos/novo")}>+ Novo atendimento</Button>}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <Card>
        {atendimentos === null ? (
          <p>Carregando...</p>
        ) : atendimentos.length === 0 ? (
          <div className="empty-state">Nenhum atendimento registrado ainda.</div>
        ) : (
          <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Equino</th>
                <th>Veterinário</th>
                <th>Data/hora</th>
                <th>Motivo</th>
                <th>Diagnóstico</th>
                <th>Tratamentos</th>
                <th>Medicamentos</th>
                <th>Valor</th>
                {podeGerenciar && <th></th>}
              </tr>
            </thead>
            <tbody>
              {atendimentos.map((atendimento) => (
                <tr key={atendimento.idAtendimento}>
                  <td>{atendimento.nomeEquino}</td>
                  <td>{atendimento.nomeVeterinario}</td>
                  <td>{formatarDataHora(atendimento.dataHora)}</td>
                  <td>{atendimento.motivo}</td>
                  <td>{atendimento.diagnostico}</td>
                  <td>{atendimento.tratamentos.length}</td>
                  <td>{atendimento.medicamentos.length}</td>
                  <td>{formatarValor(atendimento.valor)}</td>
                  {podeGerenciar && (
                    <td>
                      <div className="table__actions">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => navigate(`/atendimentos/${atendimento.idAtendimento}/editar`)}
                        >
                          Editar
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => excluir(atendimento)}>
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
