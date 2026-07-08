import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { type CompeticaoInput, competicoesApi } from "../api/competicoes";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { TextField } from "../components/ui/TextField";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

interface FormState {
  nome: string;
  dataInicio: string;
  cidade: string;
  uf: string;
  dataFim: string;
}

const emptyForm: FormState = {
  nome: "",
  dataInicio: "",
  cidade: "",
  uf: "",
  dataFim: "",
};

export function CompeticaoFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const idCompeticao = id ? Number(id) : null;
  const isEdit = idCompeticao !== null;

  const [form, setForm] = useState<FormState>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const { notifySuccess, notifyError } = useFeedback();

  useEffect(() => {
    if (!isEdit) return;
    competicoesApi
      .buscar(idCompeticao)
      .then((c) => {
        setForm({
          nome: c.nome,
          dataInicio: c.dataInicio,
          cidade: c.cidade,
          uf: c.uf,
          dataFim: c.dataFim ?? "",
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
    if (!form.nome.trim()) erros.nome = "Nome é obrigatório";
    if (!form.dataInicio) erros.dataInicio = "Data de início é obrigatória";
    if (!form.cidade.trim()) erros.cidade = "Cidade é obrigatória";
    if (!form.uf.trim()) erros.uf = "UF é obrigatória";
    if (form.dataFim && form.dataFim < form.dataInicio) {
      erros.dataFim = "A data de fim não pode ser anterior à de início";
    }
    if (Object.keys(erros).length > 0) {
      setFieldErrors(erros);
      return;
    }

    const payload: CompeticaoInput = {
      nome: form.nome.trim(),
      dataInicio: form.dataInicio,
      cidade: form.cidade.trim(),
      uf: form.uf.trim().toUpperCase(),
      dataFim: form.dataFim || null,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await competicoesApi.atualizar(idCompeticao, payload);
        notifySuccess("Competição atualizada com sucesso.");
      } else {
        await competicoesApi.criar(payload);
        notifySuccess("Competição cadastrada com sucesso.");
      }
      navigate("/competicoes");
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

  if (loading) return <p>Carregando...</p>;

  return (
    <>
      <div className="page-header">
        <div className="page-header__title">
          <h1>{isEdit ? "Editar competição" : "Nova competição"}</h1>
          <span className="page-header__subtitle">Dados do evento ou prova</span>
        </div>
      </div>

      {generalError && <div className="alert alert-danger">{generalError}</div>}

      <Card>
        <form onSubmit={handleSubmit}>
          <TextField
            name="nome"
            label="Nome"
            placeholder="Nome da competição"
            value={form.nome}
            onChange={(e) => handleChange("nome", e.target.value)}
            error={fieldErrors.nome}
            maxLength={45}
            required
          />

          <div className="field">
            <label htmlFor="dataInicio">Data de início</label>
            <input
              id="dataInicio"
              type="date"
              value={form.dataInicio}
              onChange={(e) => handleChange("dataInicio", e.target.value)}
              className={fieldErrors.dataInicio ? "has-error" : ""}
              required
            />
            {fieldErrors.dataInicio && <span className="field__error">{fieldErrors.dataInicio}</span>}
          </div>

          <div className="field">
            <label htmlFor="dataFim">Data de fim (opcional)</label>
            <input
              id="dataFim"
              type="date"
              value={form.dataFim}
              onChange={(e) => handleChange("dataFim", e.target.value)}
              className={fieldErrors.dataFim ? "has-error" : ""}
            />
            {fieldErrors.dataFim && <span className="field__error">{fieldErrors.dataFim}</span>}
          </div>

          <TextField
            name="cidade"
            label="Cidade"
            placeholder="Cidade onde ocorre a competição"
            value={form.cidade}
            onChange={(e) => handleChange("cidade", e.target.value)}
            error={fieldErrors.cidade}
            maxLength={45}
            required
          />

          <TextField
            name="uf"
            label="UF"
            placeholder="Ex.: SP, MG, RJ"
            value={form.uf}
            onChange={(e) => handleChange("uf", e.target.value)}
            error={fieldErrors.uf}
            maxLength={2}
            required
          />

          <div className="form-actions">
            <Button type="submit" disabled={saving}>
              {saving ? "Salvando..." : isEdit ? "Salvar alterações" : "Cadastrar competição"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/competicoes")}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
