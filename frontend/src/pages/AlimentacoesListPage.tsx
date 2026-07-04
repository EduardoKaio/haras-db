import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { type Alimentacao, alimentacoesApi } from "../api/alimentacoes";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

function formatarDataHora(iso: string): string {
  const data = new Date(iso);
  return Number.isNaN(data.getTime()) ? iso : data.toLocaleString("pt-BR");
}

export function AlimentacoesListPage() {
  const [alimentacoes, setAlimentacoes] = useState<Alimentacao[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();

  function carregar() {
    setError(null);
    alimentacoesApi
      .listar()
      .then(setAlimentacoes)
      .catch((err: ApiError) => setError(err.message));
  }

  useEffect(() => {
    carregar();
  }, []);

  async function excluir(alimentacao: Alimentacao) {
    if (!confirm(`Excluir a alimentação de ${alimentacao.nomeEquino}?`)) return;
    try {
      await alimentacoesApi.excluir(alimentacao.idAlimentacao);
      carregar();
      notifySuccess("Alimentação removida com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Alimentações</h1>
          <span className="page-header__subtitle">Registros de fornecimento de alimento aos equinos</span>
        </div>
        <Button onClick={() => navigate("/alimentacoes/nova")}>+ Nova alimentação</Button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <Card>
        {alimentacoes === null ? (
          <p>Carregando...</p>
        ) : alimentacoes.length === 0 ? (
          <div className="empty-state">Nenhuma alimentação registrada ainda.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Equino</th>
                <th>Alimento</th>
                <th>Quantidade</th>
                <th>Data/hora</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {alimentacoes.map((alimentacao) => (
                <tr key={alimentacao.idAlimentacao}>
                  <td>{alimentacao.nomeEquino}</td>
                  <td>{alimentacao.nomeItemEstoque}</td>
                  <td>{alimentacao.quantidade}</td>
                  <td>{formatarDataHora(alimentacao.dataHora)}</td>
                  <td>
                    <div className="table__actions">
                      <Button variant="danger" size="sm" onClick={() => excluir(alimentacao)}>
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
