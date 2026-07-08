import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { type Contrato, contratosApi } from "../api/contratos";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function ContratosListPage() {
  const [contratos, setContratos] = useState<Contrato[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const carregar = useCallback((filtro: string) => {
    setError(null);
    const params = filtro.trim() ? { nome: filtro.trim() } : undefined;
    contratosApi
      .listar(params)
      .then(setContratos)
      .catch((err: ApiError) => setError(err.message));
  }, []);

  useEffect(() => {
    carregar("");
  }, [carregar]);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => carregar(busca), 300);
    return () => clearTimeout(debounceRef.current);
  }, [busca, carregar]);

  async function excluir(contrato: Contrato) {
    if (!confirm(`Excluir contrato de ${contrato.nomeColaborador}?`)) return;
    try {
      await contratosApi.excluir(contrato.idContrato);
      carregar(busca);
      notifySuccess("Contrato removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  const temFiltro = busca.trim().length > 0;

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Contratos</h1>
          <span className="page-header__subtitle">Vínculos de trabalho dos colaboradores</span>
        </div>
        <Button onClick={() => navigate("/contratos/novo")}>+ Novo contrato</Button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <Card>
        <div className="search-bar">
          <span className="search-bar__icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar por nome do colaborador…"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        {contratos === null ? (
          <div className="card__body"><p>Carregando...</p></div>
        ) : contratos.length === 0 ? (
          <div className="empty-state">
            {temFiltro ? "Nenhum resultado encontrado para a busca." : "Nenhum contrato cadastrado ainda."}
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Colaborador</th>
                <th>Início</th>
                <th>Fim</th>
                <th>Salário</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {contratos.map((contrato) => (
                <tr key={contrato.idContrato}>
                  <td>{contrato.nomeColaborador}</td>
                  <td>{contrato.dataInicio}</td>
                  <td>
                    {contrato.dataFim ? (
                      contrato.dataFim
                    ) : (
                      <span className="badge badge-success">Ativo</span>
                    )}
                  </td>
                  <td>
                    {contrato.salario.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </td>
                  <td>
                    <div className="table__actions">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(`/contratos/${contrato.idContrato}/editar`)}
                      >
                        Editar
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => excluir(contrato)}>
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
