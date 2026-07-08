import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { type Movimentacao, movimentacoesApi } from "../api/movimentacoes";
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

export function MovimentacoesListPage() {
  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();

  const [busca, setBusca] = useState("");
  const debounceRef = useRef<number | null>(null);

  const carregar = useCallback((termoDeBusca: string = "") => {
    setError(null);
    movimentacoesApi
      .listar(termoDeBusca)
      .then(setMovimentacoes)
      .catch((err: ApiError) => setError(err.message));
  }, []);

  useEffect(() => {
    carregar(busca);
  }, [carregar]); // Chamada inicial

  function handleBuscaChange(novoValor: string) {
    setBusca(novoValor);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      carregar(novoValor);
    }, 500);
  }

  async function excluir(movimentacao: Movimentacao) {
    if (!confirm(`Excluir a movimentação de "${movimentacao.nomeItemEstoque}"?`)) return;
    try {
      await movimentacoesApi.excluir(movimentacao.idMovimentacao);
      carregar(busca);
      notifySuccess("Movimentação removida com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Movimentações de estoque</h1>
          <span className="page-header__subtitle">Entradas e saídas de itens do estoque</span>
        </div>
        <Button onClick={() => navigate("/movimentacoes/nova")}>+ Nova movimentação</Button>
      </div>

      <div className="filters-container mb-6">
        <SearchBar
          value={busca}
          onChange={handleBuscaChange}
          placeholder="Buscar por item ou tipo..."
        />
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <Card>
        {movimentacoes === null ? (
          <p>Carregando...</p>
        ) : movimentacoes.length === 0 ? (
          <div className="empty-state">Nenhuma movimentação registrada ainda.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Quantidade</th>
                <th>Item</th>
                <th>Valor Unitário</th>
                <th>Valor Total</th>
                <th>Data/Hora</th>
                <th>Motivo</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {movimentacoes.map((movimentacao) => (
                <tr key={movimentacao.idMovimentacao}>
                  <td>
                    <span
                      className={`badge ${movimentacao.tipoMovimento === "ENTRADA" ? "badge-success" : "badge-muted"
                        }`}
                    >
                      {movimentacao.tipoMovimento}
                    </span>
                  </td>
                  <td>{movimentacao.quantidadeMovimentada}</td>
                  <td>{movimentacao.nomeItemEstoque}</td>
                  <td>
                    {movimentacao.valorUnitario.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </td>
                  <td>
                    {(movimentacao.quantidadeMovimentada * movimentacao.valorUnitario).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </td>
                  <td>{formatarDataHora(movimentacao.dataHora)}</td>
                  <td>{movimentacao.motivoMovimento}</td>
                  <td>
                    <div className="table__actions">
                      <Button variant="danger" size="sm" onClick={() => excluir(movimentacao)}>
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
