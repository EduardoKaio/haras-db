import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { type MedicoVeterinario, medicosVeterinariosApi } from "../api/medicosVeterinarios";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function MedicosVeterinariosListPage() {
  const [medicos, setMedicos] = useState<MedicoVeterinario[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useFeedback();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const carregar = useCallback((filtro: string) => {
    setError(null);
    const params = filtro.trim() ? { nome: filtro.trim() } : undefined;
    medicosVeterinariosApi
      .listar(params)
      .then(setMedicos)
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

  async function excluir(medico: MedicoVeterinario) {
    if (!confirm(`Remover ${medico.nomePessoa} do quadro de médicos veterinários?`)) return;
    try {
      await medicosVeterinariosApi.excluir(medico.idPessoa);
      carregar(busca);
      notifySuccess("Médico veterinário removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  const temFiltro = busca.trim().length > 0;

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Médicos Veterinários</h1>
          <span className="page-header__subtitle">Profissionais de saúde habilitados a atender o haras</span>
        </div>
        <Button onClick={() => navigate("/medicos-veterinarios/novo")}>+ Novo médico veterinário</Button>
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
        {medicos === null ? (
          <div className="card__body"><p>Carregando...</p></div>
        ) : medicos.length === 0 ? (
          <div className="empty-state">
            {temFiltro ? "Nenhum resultado encontrado para a busca." : "Nenhum médico veterinário cadastrado ainda."}
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>CRMV</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {medicos.map((medico) => (
                <tr key={medico.idPessoa}>
                  <td>{medico.nomePessoa}</td>
                  <td>{medico.emailPessoa}</td>
                  <td>{medico.numCrmv}/{medico.ufCrmv}</td>
                  <td>
                    <div className="table__actions">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(`/medicos-veterinarios/${medico.idPessoa}/editar`)}
                      >
                        Editar
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => excluir(medico)}>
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
