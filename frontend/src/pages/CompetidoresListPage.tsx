import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { type Competidor, competidoresApi } from "../api/competidores";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function CompetidoresListPage() {
  const [competidores, setCompetidores] = useState<Competidor[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const carregar = useCallback((filtro: string) => {
    setError(null);
    const params = filtro.trim() ? { nome: filtro.trim() } : undefined;
    competidoresApi
      .listar(params)
      .then(setCompetidores)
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

  async function excluir(competidor: Competidor) {
    if (!confirm(`Remover ${competidor.nomePessoa} do quadro de competidores?`)) return;
    try {
      await competidoresApi.excluir(competidor.idPessoa);
      carregar(busca);
      notifySuccess("Competidor removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  const temFiltro = busca.trim().length > 0;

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
        <div className="search-bar">
          <span className="search-bar__icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar por nome…"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        {competidores === null ? (
          <div className="card__body"><p>Carregando...</p></div>
        ) : competidores.length === 0 ? (
          <div className="empty-state">
            {temFiltro ? "Nenhum competidor encontrado para a busca." : "Nenhum competidor cadastrado ainda."}
          </div>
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
