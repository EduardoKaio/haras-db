import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { type Categoria, categoriasApi } from "../api/categorias";
import { ApiError } from "../api/http";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function CategoriasListPage() {
  const [categorias, setCategorias] = useState<Categoria[] | null>(null);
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
    categoriasApi
      .listar(params)
      .then(setCategorias)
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

  async function excluir(cat: Categoria) {
    if (!confirm(`Excluir a categoria "${cat.nome}"?`)) return;
    try {
      await categoriasApi.excluir(cat.idCategoria);
      carregar(busca);
      notifySuccess("Categoria removida com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  const temFiltro = busca.trim().length > 0;

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Categorias</h1>
          <span className="page-header__subtitle">Categorias de competição cadastradas</span>
        </div>
        {podeGerenciar && <Button onClick={() => navigate("/categorias/novo")}>+ Nova categoria</Button>}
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
        {categorias === null ? (
          <div className="card__body"><p>Carregando...</p></div>
        ) : categorias.length === 0 ? (
          <div className="empty-state">
            {temFiltro ? "Nenhuma categoria encontrada para a busca." : "Nenhuma categoria cadastrada ainda."}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  {podeGerenciar && <th></th>}
                </tr>
              </thead>
              <tbody>
                {categorias.map((cat) => (
                  <tr key={cat.idCategoria}>
                    <td>{cat.nome}</td>
                    {podeGerenciar && (
                      <td>
                        <div className="table__actions">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => navigate(`/categorias/${cat.idCategoria}/editar`)}
                          >
                            Editar
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => excluir(cat)}>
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
