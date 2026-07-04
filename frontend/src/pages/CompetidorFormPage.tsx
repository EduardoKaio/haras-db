import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { competidoresApi } from "../api/competidores";
import { type Colaborador, colaboradoresApi } from "../api/colaboradores";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function CompetidorFormPage() {
  const navigate = useNavigate();
  const [colaboradoresElegiveis, setColaboradoresElegiveis] = useState<Colaborador[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { notifySuccess, notifyError } = useFeedback();

  useEffect(() => {
    // Competidor é especialização de Colaborador: só colaboradores que ainda não são competidores.
    Promise.all([colaboradoresApi.listar(), competidoresApi.listar()])
      .then(([colaboradores, competidores]) => {
        const jaCompetidores = new Set(competidores.map((c) => c.idPessoa));
        setColaboradoresElegiveis(colaboradores.filter((c) => !jaCompetidores.has(c.idPessoa)));
      })
      .catch((err: ApiError) => setGeneralError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setGeneralError(null);
    try {
      await competidoresApi.criar(Number(selectedId));
      notifySuccess("Competidor criado com sucesso.");
      navigate("/competidores");
    } catch (err) {
      notifyError((err as ApiError).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p>Carregando...</p>;
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>Novo competidor</h1>
          <span className="page-header__subtitle">Escolha um colaborador para torná-lo competidor</span>
        </div>
      </div>

      {generalError && <div className="alert alert-danger">{generalError}</div>}

      <Card>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="colaborador">Colaborador</label>
            <select
              id="colaborador"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              required
            >
              <option value="" disabled>
                Selecione um colaborador...
              </option>
              {colaboradoresElegiveis.map((c) => (
                <option key={c.idPessoa} value={c.idPessoa}>
                  {c.nomePessoa} ({c.emailPessoa})
                </option>
              ))}
            </select>
            {colaboradoresElegiveis.length === 0 && (
              <span className="field__error">
                Nenhum colaborador elegível. Cadastre a pessoa como colaborador primeiro.
              </span>
            )}
          </div>

          <div className="form-actions">
            <Button type="submit" disabled={saving || !selectedId}>
              {saving ? "Salvando..." : "Salvar"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/competidores")}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
