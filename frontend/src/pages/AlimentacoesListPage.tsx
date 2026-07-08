import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { type Alimentacao, alimentacoesApi } from "../api/alimentacoes";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";
import { SearchBar } from "../components/ui/SearchBar";
import { useCallback, useRef } from "react";

function formatarDataHora(iso: string): string {
  const data = new Date(iso);
  return Number.isNaN(data.getTime()) ? iso : data.toLocaleString("pt-BR");
}

export function AlimentacoesListPage() {
  const [alimentacoes, setAlimentacoes] = useState<Alimentacao[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();

  const [busca, setBusca] = useState("");
  const debounceRef = useRef<number | null>(null);

  const carregar = useCallback((termoDeBusca: string = "") => {
    setError(null);
    alimentacoesApi
      .listar(termoDeBusca)
      .then(setAlimentacoes)
      .catch((err: ApiError) => setError(err.message));
  }, []);

  useEffect(() => {
    carregar(busca);
  }, [carregar]);

  function handleBuscaChange(novoValor: string) {
    setBusca(novoValor);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      carregar(novoValor);
    }, 500);
  }

  async function excluir(alimentacao: Alimentacao) {
    if (!confirm(`Excluir a alimentação de ${alimentacao.nomeEquino}?`)) return;
    try {
      await alimentacoesApi.excluir(alimentacao.idAlimentacao);
      carregar(busca);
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
          <span className="page-header__subtitle">Registros de alimentação dos equinos</span>
        </div>
        <Button onClick={() => navigate("/alimentacoes/nova")}>+ Registrar alimentação</Button>
      </div>

      <div className="filters-container mb-6">
        <SearchBar
          value={busca}
          onChange={handleBuscaChange}
          placeholder="Buscar por alimento ou equino..."
        />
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
                <th>Unidade de Medida</th>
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
                  <td>{alimentacao.unidadeMedida?.toLowerCase()}</td>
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
