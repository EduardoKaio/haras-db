import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { type TreinoInput, treinosApi } from "../api/treinos";
import { type Equino, equinosApi } from "../api/equinos";
import { type Treinador, treinadoresApi } from "../api/treinadores";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { TextField } from "../components/ui/TextField";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

interface FormState {
  idPessoa: number;
  idEquino: number;
  status: string;
  observacoes: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  desempenho: string;
}

const emptyForm: FormState = {
  idPessoa: 0,
  idEquino: 0,
  status: "",
  observacoes: "",
  dataHoraInicio: "",
  dataHoraFim: "",
  desempenho: "",
};

export function TreinoFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const idTreino = id ? Number(id) : null;
  const isEdit = idTreino !== null;

  const [equinos, setEquinos] = useState<Equino[]>([]);
  const [treinadores, setTreinadores] = useState<Treinador[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { notifySuccess, notifyError } = useFeedback();

  useEffect(() => {
    Promise.all([equinosApi.listar(), treinadoresApi.listar()])
      .then(([todosEquinos, todosTreinadores]) => {
        setEquinos(todosEquinos);
        setTreinadores(todosTreinadores);
      })
      .catch((err: ApiError) => setGeneralError(err.message))
      .then(() => {
        if (!isEdit) return;
        return treinosApi.buscar(idTreino).then((t) => {
          setForm({
            idPessoa: t.idPessoa,
            idEquino: t.idEquino,
            status: t.status,
            observacoes: t.observacoes ?? "",
            dataHoraInicio: t.dataHoraInicio.slice(0, 16),
            dataHoraFim: t.dataHoraFim ? t.dataHoraFim.slice(0, 16) : "",
            desempenho: t.desempenho === null ? "" : String(t.desempenho),
          });
        });
      })
      .catch((err: ApiError) => setGeneralError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleChange<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setGeneralError(null);
    setFieldErrors({});

    const erros: Record<string, string> = {};
    if (!form.idPessoa) erros.idPessoa = "Selecione um treinador";
    if (!form.idEquino) erros.idEquino = "Selecione um equino";
    if (!form.status.trim()) erros.status = "Status é obrigatório";
    if (!form.dataHoraInicio) erros.dataHoraInicio = "Data/hora de início é obrigatória";
    if (form.dataHoraFim && form.dataHoraFim < form.dataHoraInicio) {
      erros.dataHoraFim = "A data/hora de fim não pode ser anterior à de início";
    }
    if (Object.keys(erros).length > 0) {
      setFieldErrors(erros);
      return;
    }

    const payload: TreinoInput = {
      idPessoa: form.idPessoa,
      idEquino: form.idEquino,
      status: form.status.trim(),
      observacoes: form.observacoes.trim() || null,
      dataHoraInicio: form.dataHoraInicio,
      dataHoraFim: form.dataHoraFim || null,
      desempenho: form.desempenho === "" ? null : Number(form.desempenho),
    };

    setSaving(true);
    try {
      if (isEdit) {
        await treinosApi.atualizar(idTreino, payload);
        notifySuccess("Treino atualizado com sucesso.");
      } else {
        await treinosApi.criar(payload);
        notifySuccess("Treino registrado com sucesso.");
      }
      navigate("/treinos");
    } catch (err) {
      const apiError = err as ApiError;
      if (apiError.fieldErrors) {
        setFieldErrors(apiError.fieldErrors);
      } else {
        notifyError(apiError.message);
      }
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
          <h1>{isEdit ? "Editar treino" : "Novo treino"}</h1>
          <span className="page-header__subtitle">Sessão de treino de um equino conduzida por um treinador</span>
        </div>
      </div>

      {generalError && <div className="alert alert-danger">{generalError}</div>}

      <Card>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="treinador">Treinador</label>
            <select
              id="treinador"
              value={form.idPessoa || ""}
              onChange={(e) => handleChange("idPessoa", Number(e.target.value))}
              required
            >
              <option value="" disabled>
                Selecione um treinador...
              </option>
              {treinadores.map((t) => (
                <option key={t.idPessoa} value={t.idPessoa}>
                  {t.nomePessoa} ({t.emailPessoa})
                </option>
              ))}
            </select>
            {treinadores.length === 0 && (
              <span className="field__error">Nenhum treinador cadastrado. Cadastre um treinador primeiro.</span>
            )}
            {fieldErrors.idPessoa && <span className="field__error">{fieldErrors.idPessoa}</span>}
          </div>

          <div className="field">
            <label htmlFor="equino">Equino</label>
            <select
              id="equino"
              value={form.idEquino || ""}
              onChange={(e) => handleChange("idEquino", Number(e.target.value))}
              required
            >
              <option value="" disabled>
                Selecione um equino...
              </option>
              {equinos.map((equino) => (
                <option key={equino.idEquino} value={equino.idEquino}>
                  {equino.nome} ({equino.registro})
                </option>
              ))}
            </select>
            {fieldErrors.idEquino && <span className="field__error">{fieldErrors.idEquino}</span>}
          </div>

          <TextField
            name="status"
            label="Status"
            placeholder="Ex.: Planejado, Em andamento, Concluído"
            value={form.status}
            onChange={(e) => handleChange("status", e.target.value)}
            error={fieldErrors.status}
            maxLength={45}
            required
          />

          <div className="field">
            <label htmlFor="dataHoraInicio">Início</label>
            <input
              id="dataHoraInicio"
              type="datetime-local"
              value={form.dataHoraInicio}
              onChange={(e) => handleChange("dataHoraInicio", e.target.value)}
              className={fieldErrors.dataHoraInicio ? "has-error" : ""}
              required
            />
            {fieldErrors.dataHoraInicio && <span className="field__error">{fieldErrors.dataHoraInicio}</span>}
          </div>

          <div className="field">
            <label htmlFor="dataHoraFim">Fim (opcional)</label>
            <input
              id="dataHoraFim"
              type="datetime-local"
              value={form.dataHoraFim}
              onChange={(e) => handleChange("dataHoraFim", e.target.value)}
              className={fieldErrors.dataHoraFim ? "has-error" : ""}
            />
            {fieldErrors.dataHoraFim && <span className="field__error">{fieldErrors.dataHoraFim}</span>}
          </div>

          <TextField
            name="desempenho"
            label="Desempenho (opcional)"
            type="number"
            step="0.01"
            placeholder="Nota/índice de desempenho"
            value={form.desempenho}
            onChange={(e) => handleChange("desempenho", e.target.value)}
            error={fieldErrors.desempenho}
          />

          <TextField
            name="observacoes"
            label="Observações (opcional)"
            value={form.observacoes}
            onChange={(e) => handleChange("observacoes", e.target.value)}
            error={fieldErrors.observacoes}
            maxLength={45}
          />

          <div className="form-actions">
            <Button type="submit" disabled={saving}>
              {saving ? "Salvando..." : isEdit ? "Salvar alterações" : "Registrar treino"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/treinos")}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
