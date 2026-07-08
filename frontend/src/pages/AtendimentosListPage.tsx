import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { type Atendimento, atendimentosApi } from "../api/atendimentos";
import { ApiError } from "../api/http";
import { useAuth } from "../auth/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";
import { SearchBar } from "../components/ui/SearchBar";
import { useCallback, useRef } from "react";

function formatarDataHora(iso: string): string {
  const data = new Date(iso);
  return Number.isNaN(data.getTime()) ? iso : data.toLocaleString("pt-BR");
}

function formatarValor(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function AtendimentosListPage() {
  const [atendimentos, setAtendimentos] = useState<Atendimento[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { hasAnyRole } = useAuth();
  const { notifySuccess, notifyError } = useFeedback();

  const podeGerenciar = hasAnyRole(["GERENTE", "VETERINARIO"]);

  const [busca, setBusca] = useState("");
  const [valorMin, setValorMin] = useState<number | "">("");
  const [valorMax, setValorMax] = useState<number | "">("");
  const debounceRef = useRef<number | null>(null);

  const carregar = useCallback((termoDeBusca: string = "", vMin: number | "" = valorMin, vMax: number | "" = valorMax) => {
    setError(null);
    atendimentosApi
      .listar(termoDeBusca, vMin !== "" ? vMin : undefined, vMax !== "" ? vMax : undefined)
      .then(setAtendimentos)
      .catch((err: ApiError) => setError(err.message));
  }, [valorMin, valorMax]); // Depend on valorMin and valorMax or pass them explicitly

  useEffect(() => {
    carregar(busca, valorMin, valorMax);
  }, [carregar, valorMin, valorMax]); // Notice that carregar changes when valorMin/valorMax changes but also we call it on mount

  function handleBuscaChange(novoValor: string) {
    setBusca(novoValor);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      // Usamos as referências mais recentes do state ao disparar
      carregar(novoValor, valorMin, valorMax);
    }, 500);
  }



  async function excluir(atendimento: Atendimento) {
    if (!confirm(`Excluir o atendimento de ${atendimento.nomeEquino} em ${formatarDataHora(atendimento.dataHora)}?`)) {
      return;
    }
    try {
      await atendimentosApi.excluir(atendimento.idAtendimento);
      carregar(busca, valorMin, valorMax);
      notifySuccess("Atendimento removido com sucesso.");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Atendimentos Médicos</h1>
          <span className="page-header__subtitle">Registros de consultas, exames e tratamentos</span>
        </div>
        {podeGerenciar && (
          <Button onClick={() => navigate("/atendimentos/novo")}>+ Registrar atendimento</Button>
        )}
      </div>

      <div className="filters-container mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex-1 w-full">
          <SearchBar
            value={busca}
            onChange={handleBuscaChange}
            placeholder="Buscar por equino ou veterinário..."
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <input
            type="number"
            className="input"
            placeholder="Valor min"
            value={valorMin}
            onChange={(e) => setValorMin(e.target.value ? Number(e.target.value) : "")}
            style={{ width: "120px" }}
          />
          <input
            type="number"
            className="input"
            placeholder="Valor max"
            value={valorMax}
            onChange={(e) => setValorMax(e.target.value ? Number(e.target.value) : "")}
            style={{ width: "120px" }}
          />
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <Card>
        {atendimentos === null ? (
          <p>Carregando...</p>
        ) : atendimentos.length === 0 ? (
          <div className="empty-state">Nenhum atendimento registrado ainda.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Equino</th>
                  <th>Veterinário</th>
                  <th>Data/hora</th>
                  <th>Motivo</th>
                  <th>Diagnóstico</th>
                  <th>Tratamentos</th>
                  <th>Medicamentos</th>
                  <th>Valor</th>
                  {podeGerenciar && <th></th>}
                </tr>
              </thead>
              <tbody>
                {atendimentos.map((atendimento) => (
                  <tr key={atendimento.idAtendimento}>
                    <td>{atendimento.nomeEquino}</td>
                    <td>{atendimento.nomeVeterinario}</td>
                    <td>{formatarDataHora(atendimento.dataHora)}</td>
                    <td>{atendimento.motivo}</td>
                    <td>{atendimento.diagnostico}</td>
                    <td>{atendimento.tratamentos.length}</td>
                    <td>{atendimento.medicamentos.length}</td>
                    <td>{formatarValor(atendimento.valor)}</td>
                    {podeGerenciar && (
                      <td>
                        <div className="table__actions">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => navigate(`/atendimentos/${atendimento.idAtendimento}/editar`)}
                          >
                            Editar
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => excluir(atendimento)}>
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
