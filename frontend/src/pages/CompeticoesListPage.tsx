import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { type Competicao, competicoesApi } from "../api/competicoes";
import { ApiError } from "../api/http";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

function formatarData(iso: string | null): string {
  if (!iso) return "—";
  const data = new Date(iso + "T00:00:00");
  return Number.isNaN(data.getTime()) ? iso : data.toLocaleDateString("pt-BR");
}

export function CompeticoesListPage() {
  const [competicoes, setCompeticoes] = useState<Competicao[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const { hasAnyRole } = useAuth();
  const { notifySuccess, notifyError } = useFeedback();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const podeGerenciar = hasAnyRole(["GERENTE", "COMPETIDOR"]);

  const carregar = useCallback((filtro: string) => {
    setError(null);
    const params = filtro.trim() ? { nome: filtro.trim() } : undefined;
    competicoesApi
      .listar(params)
      .then(setCompeticoes)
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

  async function excluir(comp: Competicao) {
    if (!confirm(`Excluir a competição "${comp.nome}"?`)) return;
    try {
      await competicoesApi.excluir(comp.idCompeticao);
      carregar(busca);
      notifySuccess("Competição removida com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  const temFiltro = busca.trim().length > 0;

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Competições</h1>
          <span className="page-header__subtitle">Eventos e provas cadastradas no sistema</span>
        </div>
        {podeGerenciar && <Button onClick={() => navigate("/competicoes/novo")}>+ Nova competição</Button>}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <Card>
        <div className="search-bar">
          <span className="search-bar__icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar por nome ou cidade…"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        {competicoes === null ? (
          <div className="card__body"><p>Carregando...</p></div>
        ) : competicoes.length === 0 ? (
          <div className="empty-state">
            {temFiltro ? "Nenhuma competição encontrada para a busca." : "Nenhuma competição cadastrada ainda."}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Cidade</th>
                  <th>UF</th>
                  <th>Início</th>
                  <th>Fim</th>
                  {podeGerenciar && <th></th>}
                </tr>
              </thead>
              <tbody>
                {competicoes.map((comp) => (
                  <tr key={comp.idCompeticao}>
                    <td>{comp.nome}</td>
                    <td>{comp.cidade}</td>
                    <td>{comp.uf}</td>
                    <td>{formatarData(comp.dataInicio)}</td>
                    <td>{formatarData(comp.dataFim)}</td>
                    {podeGerenciar && (
                      <td>
                        <div className="table__actions">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => navigate(`/competicoes/${comp.idCompeticao}/editar`)}
                          >
                            Editar
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => excluir(comp)}>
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
