import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { type Tratador, tratadoresApi } from "../api/tratadores";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function TratadoresListPage() {
  const [tratadores, setTratadores] = useState<Tratador[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const carregar = useCallback((filtro: string) => {
    setError(null);
    const params = filtro.trim() ? { nome: filtro.trim() } : undefined;
    tratadoresApi
      .listar(params)
      .then(setTratadores)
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

  async function excluir(tratador: Tratador) {
    if (!confirm(`Remover ${tratador.nomePessoa} do quadro de tratadores?`)) return;
    try {
      await tratadoresApi.excluir(tratador.idPessoa);
      carregar(busca);
      notifySuccess("Tratador removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  const temFiltro = busca.trim().length > 0;

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Tratadores</h1>
          <span className="page-header__subtitle">Colaboradores responsáveis pela rotina de manejo</span>
        </div>
        <Button onClick={() => navigate("/tratadores/novo")}>+ Novo tratador</Button>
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
        {tratadores === null ? (
          <div className="card__body"><p>Carregando...</p></div>
        ) : tratadores.length === 0 ? (
          <div className="empty-state">
            {temFiltro ? "Nenhum tratador encontrado para a busca." : "Nenhum tratador cadastrado ainda."}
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
              {tratadores.map((tratador) => (
                <tr key={tratador.idPessoa}>
                  <td>{tratador.nomePessoa}</td>
                  <td>{tratador.emailPessoa}</td>
                  <td>
                    <div className="table__actions">
                      <Button variant="danger" size="sm" onClick={() => excluir(tratador)}>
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
