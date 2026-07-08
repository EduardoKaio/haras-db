import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { type Pessoa, pessoasApi } from "../api/pessoas";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function PessoasListPage() {
  const [pessoas, setPessoas] = useState<Pessoa[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const carregar = useCallback((filtro: string) => {
    setError(null);
    const params = filtro.trim() ? { nome: filtro.trim() } : undefined;
    pessoasApi
      .listar(params)
      .then(setPessoas)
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

  async function excluir(pessoa: Pessoa) {
    if (!confirm(`Excluir ${pessoa.nome}?`)) return;
    try {
      await pessoasApi.excluir(pessoa.idPessoa);
      carregar(busca);
      notifySuccess("Pessoa removida com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  const temFiltro = busca.trim().length > 0;

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Pessoas</h1>
          <span className="page-header__subtitle">Cadastro base de pessoas do haras</span>
        </div>
        <Button onClick={() => navigate("/pessoas/novo")}>+ Nova pessoa</Button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <Card>
        <div className="search-bar">
          <span className="search-bar__icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar por nome ou CPF…"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        {pessoas === null ? (
          <div className="card__body"><p>Carregando...</p></div>
        ) : pessoas.length === 0 ? (
          <div className="empty-state">
            {temFiltro ? "Nenhum resultado encontrado para a busca." : "Nenhuma pessoa cadastrada ainda."}
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>CPF</th>
                <th>Email</th>
                <th>Perfil</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pessoas.map((pessoa) => (
                <tr key={pessoa.idPessoa}>
                  <td>{pessoa.nome}</td>
                  <td>{pessoa.cpf}</td>
                  <td>{pessoa.email}</td>
                  <td>
                    <span className={`badge ${pessoa.gerente ? "badge-success" : "badge-muted"}`}>
                      {pessoa.gerente ? "Gerente" : "Padrão"}
                    </span>
                  </td>
                  <td>
                    <div className="table__actions">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(`/pessoas/${pessoa.idPessoa}/editar`)}
                      >
                        Editar
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => excluir(pessoa)}>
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
