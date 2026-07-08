import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { alimentacoesApi, type AlimentacaoInput } from "../api/alimentacoes";
import { type Equino, equinosApi } from "../api/equinos";
import { type ItemEstoque, itensEstoqueApi } from "../api/itensEstoque";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { TextField } from "../components/ui/TextField";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

const emptyForm: AlimentacaoInput = {
  idEquino: 0,
  idItemEstoque: 0,
  quantidade: 0,
  dataHora: "",
  unidadeMedida: ""
};

const unidadesMedida = [
  // Massa
  { value: "mg", label: "Miligrama (mg)" },
  { value: "g", label: "Grama (g)" },
  { value: "kg", label: "Quilograma (kg)" },
  { value: "t", label: "Tonelada (t)" },

  // Volume
  { value: "ml", label: "Mililitro (mL)" },
  { value: "l", label: "Litro (L)" },
];

export function AlimentacaoFormPage() {
  const navigate = useNavigate();

  const [equinos, setEquinos] = useState<Equino[]>([]);
  const [alimentos, setAlimentos] = useState<ItemEstoque[]>([]);
  const [form, setForm] = useState<AlimentacaoInput>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { notifySuccess, notifyError } = useFeedback();

  useEffect(() => {
    Promise.all([equinosApi.listar(), itensEstoqueApi.listar()])
      .then(([todosEquinos, todosItens]) => {
        setEquinos(todosEquinos);
        // Alimentação só aceita itens de estoque do subtipo Alimento.
        setAlimentos(todosItens.filter((item) => item.tipo === "ALIMENTO"));
      })
      .catch((err: ApiError) => setGeneralError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function handleChange<K extends keyof AlimentacaoInput>(key: K, value: AlimentacaoInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setGeneralError(null);
    setFieldErrors({});
    try {
      await alimentacoesApi.criar(form);
      notifySuccess("Alimentação criada com sucesso.");
      navigate("/alimentacoes");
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
          <h1>Nova alimentação</h1>
          <span className="page-header__subtitle">Registre o fornecimento de um alimento a um equino</span>
        </div>
      </div>

      {generalError && <div className="alert alert-danger">{generalError}</div>}

      <Card>
        <form onSubmit={handleSubmit}>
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

          <div className="field">
            <label htmlFor="alimento">Alimento</label>
            <select
              id="alimento"
              value={form.idItemEstoque || ""}
              onChange={(e) => handleChange("idItemEstoque", Number(e.target.value))}
              required
            >
              <option value="" disabled>
                Selecione um alimento...
              </option>
              {alimentos.map((item) => (
                <option key={item.idItemEstoque} value={item.idItemEstoque}>
                  {item.nome} ({item.unidadeMedida})
                </option>
              ))}
            </select>
            {alimentos.length === 0 && (
              <span className="field__error">Nenhum item de estoque do tipo Alimento cadastrado.</span>
            )}
            {fieldErrors.idItemEstoque && <span className="field__error">{fieldErrors.idItemEstoque}</span>}
          </div>

          <TextField
            name="quantidade"
            label="Quantidade"
            type="number"
            step="0.01"
            min="0.01"
            value={form.quantidade || ""}
            onChange={(e) => handleChange("quantidade", Number(e.target.value))}
            error={fieldErrors.quantidade}
            required
          />

          <div className="field">
            <label htmlFor="unidadeMedida">Unidade de medida</label>
            <select
              id="unidadeMedida"
              value={form.unidadeMedida}
              onChange={(e) => handleChange("unidadeMedida", e.target.value)}
              required
            >
              <option value="">Selecione...</option>

              <optgroup label="Massa">
                {unidadesMedida
                  .filter((u) => ["mg", "g", "kg", "t"].includes(u.value))
                  .map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
              </optgroup>

              <optgroup label="Volume">
                {unidadesMedida
                  .filter((u) => ["ml", "l"].includes(u.value))
                  .map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
              </optgroup>
            </select>
          </div>

          <div className="field">
            <label htmlFor="dataHora">Data/hora</label>
            <input
              id="dataHora"
              type="datetime-local"
              value={form.dataHora}
              onChange={(e) => handleChange("dataHora", e.target.value)}
              className={fieldErrors.dataHora ? "has-error" : ""}
              required
            />
            {fieldErrors.dataHora && <span className="field__error">{fieldErrors.dataHora}</span>}
          </div>

          <div className="form-actions">
            <Button type="submit" disabled={saving}>
              {saving ? "Salvando..." : "Registrar alimentação"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/alimentacoes")}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
