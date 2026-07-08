import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { type Equino, equinosApi } from "../api/equinos";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function EquinosListPage() {
  const [equinos, setEquinos] = useState<Equino[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [statusFiltro, setStatusFiltro] = useState("");
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const carregar = useCallback((filtroNome: string, filtroStatus: string) => {
    setError(null);
    const params: Record<string, string | undefined> = {};
    if (filtroNome.trim()) params.nome = filtroNome.trim();
    if (filtroStatus) params.status = filtroStatus;
    equinosApi
      .listar(Object.keys(params).length > 0 ? params : undefined)
      .then(setEquinos)
      .catch((err: ApiError) => setError(err.message));
  }, []);

  useEffect(() => {
    carregar("", "");
  }, [carregar]);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => carregar(busca, statusFiltro), 300);
    return () => clearTimeout(debounceRef.current);
  }, [busca, statusFiltro, carregar]);

  async function excluir(equino: Equino) {
    if (!confirm(`Excluir ${equino.nome}?`)) return;
    try {
      await equinosApi.excluir(equino.idEquino);
      carregar(busca, statusFiltro);
      notifySuccess("Equino removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  const temFiltro = busca.trim().length > 0 || statusFiltro.length > 0;

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Equinos</h1>
          <span className="page-header__subtitle">Cavalos cadastrados no haras</span>
        </div>
        <Button onClick={() => navigate("/equinos/novo")}>+ Novo equino</Button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <Card>
        <div className="search-bar">
          <span className="search-bar__icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar por nome ou raça…"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          <select value={statusFiltro} onChange={(e) => setStatusFiltro(e.target.value)}>
            <option value="">Todos os status</option>
            <option value="Ativo">Ativo</option>
            <option value="Inativo">Inativo</option>
            <option value="Vendido">Vendido</option>
            <option value="Óbito">Óbito</option>
          </select>
        </div>
        {equinos === null ? (
          <div className="card__body"><p>Carregando...</p></div>
        ) : equinos.length === 0 ? (
          <div className="empty-state">
            {temFiltro ? "Nenhum resultado encontrado para a busca." : "Nenhum equino cadastrado ainda."}
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Raça</th>
                <th>Registro</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {equinos.map((equino) => (
                <tr key={equino.idEquino}>
                  <td>{equino.nome}</td>
                  <td>{equino.raca}</td>
                  <td>{equino.registro}</td>
                  <td>
                    <span className="badge badge-muted">{equino.status}</span>
                  </td>
                  <td>
                    <div className="table__actions">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(`/equinos/${equino.idEquino}/editar`)}
                      >
                        Editar
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => excluir(equino)}>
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
