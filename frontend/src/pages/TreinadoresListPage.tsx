import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { type Treinador, treinadoresApi } from "../api/treinadores";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function TreinadoresListPage() {
  const [treinadores, setTreinadores] = useState<Treinador[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const carregar = useCallback((filtro: string) => {
    setError(null);
    const params = filtro.trim() ? { nome: filtro.trim() } : undefined;
    treinadoresApi
      .listar(params)
      .then(setTreinadores)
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

  async function excluir(treinador: Treinador) {
    if (!confirm(`Remover ${treinador.nomePessoa} do quadro de treinadores?`)) return;
    try {
      await treinadoresApi.excluir(treinador.idPessoa);
      carregar(busca);
      notifySuccess("Treinador removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  const temFiltro = busca.trim().length > 0;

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
        <div className="search-bar">
          <span className="search-bar__icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar por nome…"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        {treinadores === null ? (
          <div className="card__body"><p>Carregando...</p></div>
        ) : treinadores.length === 0 ? (
          <div className="empty-state">
            {temFiltro ? "Nenhum treinador encontrado para a busca." : "Nenhum treinador cadastrado ainda."}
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
