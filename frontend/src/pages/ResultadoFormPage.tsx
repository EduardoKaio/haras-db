import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { type ResultadoInput, resultadosApi } from "../api/resultados";
import { type SenhaInscricao, senhasApi } from "../api/senhas";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { TextField } from "../components/ui/TextField";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

interface FormState {
  idSenha: number;
  colocacao: string;
  valorPremiacao: string;
}

const emptyForm: FormState = {
  idSenha: 0,
  colocacao: "",
  valorPremiacao: "",
};

export function ResultadoFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const idResultado = id ? Number(id) : null;
  const isEdit = idResultado !== null;

  const [senhas, setSenhas] = useState<SenhaInscricao[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { notifySuccess, notifyError } = useFeedback();

  useEffect(() => {
    senhasApi
      .listar()
      .then(setSenhas)
      .catch((err: ApiError) => setGeneralError(err.message))
      .then(() => {
        if (!isEdit) return;
        return resultadosApi.buscar(idResultado).then((r) => {
          setForm({
            idSenha: r.idSenha,
            colocacao: String(r.colocacao),
            valorPremiacao: r.valorPremiacao === null ? "" : String(r.valorPremiacao),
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
    if (!form.idSenha) erros.idSenha = "Selecione uma inscrição";
    if (!form.colocacao) erros.colocacao = "Colocação é obrigatória";
    if (Object.keys(erros).length > 0) {
      setFieldErrors(erros);
      return;
    }

    const payload: ResultadoInput = {
      idSenha: form.idSenha,
      colocacao: Number(form.colocacao),
      valorPremiacao: form.valorPremiacao === "" ? null : Number(form.valorPremiacao),
    };

    setSaving(true);
    try {
      if (isEdit) {
        await resultadosApi.atualizar(idResultado, payload);
        notifySuccess("Resultado atualizado com sucesso.");
      } else {
        await resultadosApi.criar(payload);
        notifySuccess("Resultado registrado com sucesso.");
      }
      navigate("/resultados");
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
          <h1>{isEdit ? "Editar resultado" : "Novo resultado"}</h1>
          <span className="page-header__subtitle">Colocação e premiação de uma inscrição</span>
        </div>
      </div>

      {generalError && <div className="alert alert-danger">{generalError}</div>}

      <Card>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="senha">Inscrição (Senha)</label>
            <select
              id="senha"
              value={form.idSenha || ""}
              onChange={(e) => handleChange("idSenha", Number(e.target.value))}
              required
            >
              <option value="" disabled>
                Selecione uma inscrição...
              </option>
              {senhas.map((s) => (
                <option key={s.idSenha} value={s.idSenha}>
                  Nº {s.numero} — {s.nomeCompetidor} / {s.nomeEquino} ({s.nomeCompeticao})
                </option>
              ))}
            </select>
            {senhas.length === 0 && (
              <span className="field__error">Nenhuma inscrição cadastrada. Registre uma inscrição primeiro.</span>
            )}
            {fieldErrors.idSenha && <span className="field__error">{fieldErrors.idSenha}</span>}
          </div>

          <TextField
            name="colocacao"
            label="Colocação"
            type="number"
            min="1"
            placeholder="Ex.: 1, 2, 3..."
            value={form.colocacao}
            onChange={(e) => handleChange("colocacao", e.target.value)}
            error={fieldErrors.colocacao}
            required
          />

          <TextField
            name="valorPremiacao"
            label="Valor da premiação (opcional)"
            type="number"
            step="0.01"
            placeholder="Valor em R$"
            value={form.valorPremiacao}
            onChange={(e) => handleChange("valorPremiacao", e.target.value)}
            error={fieldErrors.valorPremiacao}
          />

          <div className="form-actions">
            <Button type="submit" disabled={saving}>
              {saving ? "Salvando..." : isEdit ? "Salvar alterações" : "Registrar resultado"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/resultados")}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
