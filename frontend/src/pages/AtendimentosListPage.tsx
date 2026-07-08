import { Fragment, useEffect, useState } from "react";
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
  const [expandidoId, setExpandidoId] = useState<number | null>(null);
  const navigate = useNavigate();
  const { hasAnyRole } = useAuth();
  const { notifySuccess, notifyError } = useFeedback();

  const podeGerenciar = hasAnyRole(["GERENTE", "VETERINARIO"]);
  // Colunas visíveis: Equino, Veterinário, Data/hora, Valor, ações (+1 se puder gerenciar).
  const totalColunas = podeGerenciar ? 5 : 4;

  function toggleDetalhe(id: number) {
    setExpandidoId((atual) => (atual === id ? null : id));
  }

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
                <th>Valor</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {atendimentos.map((atendimento) => {
                const aberto = expandidoId === atendimento.idAtendimento;
                return (
                  <Fragment key={atendimento.idAtendimento}>
                    <tr>
                      <td>{atendimento.nomeEquino}</td>
                      <td>{atendimento.nomeVeterinario}</td>
                      <td>{formatarDataHora(atendimento.dataHora)}</td>
                      <td>{formatarValor(atendimento.valor)}</td>
                      <td>
                        <div className="table__actions">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => toggleDetalhe(atendimento.idAtendimento)}
                            aria-expanded={aberto}
                          >
                            {aberto ? "Ocultar" : "Detalhes"}
                          </Button>
                          {podeGerenciar && (
                            <>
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
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                    {aberto && (
                      <tr className="detail-row">
                        <td colSpan={totalColunas}>
                          <div className="detail-panel">
                            <div className="detail-panel__item">
                              <span className="detail-panel__label">Motivo</span>
                              <span>{atendimento.motivo}</span>
                            </div>
                            <div className="detail-panel__item">
                              <span className="detail-panel__label">Diagnóstico</span>
                              <span>{atendimento.diagnostico}</span>
                            </div>
                            <div className="detail-panel__item">
                              <span className="detail-panel__label">Tratamentos</span>
                              {atendimento.tratamentos.length === 0 ? (
                                <span className="checkbox-group__meta">Nenhum tratamento registrado.</span>
                              ) : (
                                <ul className="detail-panel__list">
                                  {atendimento.tratamentos.map((t) => (
                                    <li key={t}>{t}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                            <div className="detail-panel__item">
                              <span className="detail-panel__label">Medicamentos</span>
                              {atendimento.medicamentos.length === 0 ? (
                                <span className="checkbox-group__meta">Nenhum medicamento aplicado.</span>
                              ) : (
                                <ul className="detail-panel__list">
                                  {atendimento.medicamentos.map((m) => (
                                    <li key={m.idItemEstoque}>
                                      {m.nome} — {m.dosagem} {m.unidadeMedida}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
          </div>
        )}
      </Card>
    </>
  );
}
