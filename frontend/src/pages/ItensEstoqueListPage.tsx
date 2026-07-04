import { useEffect, useState } from "react";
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
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();
  const { hasRole } = useAuth();
  const isGerente = hasRole("GERENTE");

  function carregar() {
    setError(null);
    itensEstoqueApi
      .listar()
      .then(setItens)
      .catch((err: ApiError) => setError(err.message));
  }

  useEffect(() => {
    carregar();
  }, []);

  async function excluir(item: ItemEstoque) {
    if (!confirm(`Excluir o item de estoque "${item.nome}"?`)) return;
    try {
      await itensEstoqueApi.excluir(item.idItemEstoque);
      carregar();
      notifySuccess("Item de estoque removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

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
        {itens === null ? (
          <p>Carregando...</p>
        ) : itens.length === 0 ? (
          <div className="empty-state">Nenhum item de estoque cadastrado ainda.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Unidade</th>
                <th>Validade</th>
                <th>Quantidade atual</th>
                <th>Tipo</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {itens.map((item) => (
                <tr key={item.idItemEstoque}>
                  <td>{item.nome}</td>
                  <td>{item.unidadeMedida}</td>
                  <td>{item.dataValidade}</td>
                  <td>{item.quantidadeAtual}</td>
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
