import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { type ItemEstoque, itensEstoqueApi } from "../api/itensEstoque";
import { ApiError } from "../api/http";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function ItensEstoqueListPage() {
  const [itens, setItens] = useState<ItemEstoque[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { hasRole } = useAuth();
  const isGerente = hasRole("GERENTE");


  const carregar = useCallback((filtro: string) => {
    setError(null);
    const params = filtro.trim() ? { nome: filtro.trim() } : undefined;
    itensEstoqueApi
      .listar(params)
      .then(setItens)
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

  async function excluir(item: ItemEstoque) {
    if (!confirm(`Excluir o item de estoque "${item.nome}"?`)) return;
    try {
      await itensEstoqueApi.excluir(item.idItemEstoque);
      carregar(busca);
      notifySuccess("Item removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  const temFiltro = busca.trim().length > 0;

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Itens de estoque</h1>
          <span className="page-header__subtitle">Medicamentos e alimentos cadastrados no estoque</span>
        </div>
        {isGerente && <Button onClick={() => navigate("/itens-estoque/novo")}>+ Novo item</Button>}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <Card>
        <div className="search-bar">
          <span className="search-bar__icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar por nome ou tipo…"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        {itens === null ? (
          <div className="card__body"><p>Carregando...</p></div>
        ) : itens.length === 0 ? (
          <div className="empty-state">
            {temFiltro ? "Nenhum item encontrado para a busca." : "Nenhum item cadastrado no estoque ainda."}
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Quantidade atual</th>
                <th>Nome</th>
                <th>Conteúdo Por Unidade</th>
                <th>Unidade De Medida</th>
                <th>Validade</th>
                <th>Tipo</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {itens.map((item) => (
                <tr key={item.idItemEstoque}>
                  <td>{item.quantidadeAtual}</td>
                  <td>{item.nome}</td>
                  <td>{item.conteudo}</td>
                  <td>{item.unidadeMedida}</td>
                  <td>{item.dataValidade}</td>
                  <td>
                    <span className="badge badge-muted">{item.tipo}</span>
                  </td>
                  <td>
                    {isGerente && (
                      <div className="table__actions">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => navigate(`/itens-estoque/${item.idItemEstoque}/editar`)}
                        >
                          Editar
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => excluir(item)}>
                          Excluir
                        </Button>
                      </div>
                    )}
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
