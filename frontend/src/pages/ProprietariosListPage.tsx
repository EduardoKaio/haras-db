import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { type Proprietario, proprietariosApi } from "../api/proprietarios";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function ProprietariosListPage() {
  const [proprietarios, setProprietarios] = useState<Proprietario[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const carregar = useCallback((filtro: string) => {
    setError(null);
    const params = filtro.trim() ? { nome: filtro.trim() } : undefined;
    proprietariosApi
      .listar(params)
      .then(setProprietarios)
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

  async function excluir(proprietario: Proprietario) {
    if (!confirm(`Remover ${proprietario.nomePessoa} do quadro de proprietários?`)) return;
    try {
      await proprietariosApi.excluir(proprietario.idPessoa);
      carregar(busca);
      notifySuccess("Proprietário removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  const temFiltro = busca.trim().length > 0;

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Proprietários</h1>
          <span className="page-header__subtitle">Pessoas que possuem equinos no haras</span>
        </div>
        <Button onClick={() => navigate("/proprietarios/novo")}>+ Novo proprietário</Button>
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
        {proprietarios === null ? (
          <div className="card__body"><p>Carregando...</p></div>
        ) : proprietarios.length === 0 ? (
          <div className="empty-state">
            {temFiltro ? "Nenhum resultado encontrado para a busca." : "Nenhum proprietário cadastrado ainda."}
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
              {proprietarios.map((proprietario) => (
                <tr key={proprietario.idPessoa}>
                  <td>{proprietario.nomePessoa}</td>
                  <td>{proprietario.emailPessoa}</td>
                  <td>
                    <div className="table__actions">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(`/proprietarios/${proprietario.idPessoa}`)}
                      >
                        Gerenciar equinos
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => excluir(proprietario)}>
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
