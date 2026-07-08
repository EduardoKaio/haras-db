import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { movimentacoesApi, type MovimentacaoInput } from "../api/movimentacoes";
import { type ItemEstoque, itensEstoqueApi } from "../api/itensEstoque";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { TextField } from "../components/ui/TextField";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

const emptyForm: MovimentacaoInput = {
  idItemEstoque: 0,
  valorUnitario: 0,
  quantidadeMovimentada: 0,
  dataHora: "",
  tipoMovimento: "ENTRADA",
  motivoMovimento: "",
};

export function MovimentacaoFormPage() {
  const navigate = useNavigate();

  const [itensEstoque, setItensEstoque] = useState<ItemEstoque[]>([]);
  const [form, setForm] = useState<MovimentacaoInput>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { notifySuccess, notifyError } = useFeedback();

  useEffect(() => {
    itensEstoqueApi
      .listar()
      .then(setItensEstoque)
      .catch((err: ApiError) => setGeneralError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function handleChange<K extends keyof MovimentacaoInput>(key: K, value: MovimentacaoInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setGeneralError(null);
    setFieldErrors({});
    try {
      await movimentacoesApi.criar(form);
      notifySuccess("Movimentação criada com sucesso.");
      navigate("/movimentacoes");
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
          <h1>Nova movimentação</h1>
          <span className="page-header__subtitle">Registre uma entrada ou saída de item de estoque</span>
        </div>
      </div>

      {generalError && <div className="alert alert-danger">{generalError}</div>}

      <Card>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="itemEstoque">Item de estoque</label>
            <select
              id="itemEstoque"
              value={form.idItemEstoque || ""}
              onChange={(e) => handleChange("idItemEstoque", Number(e.target.value))}
              required
            >
              <option value="" disabled>
                Selecione um item...
              </option>
              {itensEstoque.map((item) => (
                <option key={item.idItemEstoque} value={item.idItemEstoque}>
                  {item.nome} ({item.unidadeMedida})
                </option>
              ))}
            </select>
            {fieldErrors.idItemEstoque && <span className="field__error">{fieldErrors.idItemEstoque}</span>}
          </div>

          <div className="field">
            <label htmlFor="tipoMovimento">Tipo de movimento</label>
            <select
              id="tipoMovimento"
              value={form.tipoMovimento}
              onChange={(e) => handleChange("tipoMovimento", e.target.value as MovimentacaoInput["tipoMovimento"])}
              required
            >
              <option value="ENTRADA">Entrada</option>
              <option value="SAIDA">Saída</option>
            </select>
            {fieldErrors.tipoMovimento && <span className="field__error">{fieldErrors.tipoMovimento}</span>}
          </div>

          <TextField
            name="quantidadeMovimentada"
            label="Quantidade movimentada (Considerando a unidade do item)"
            type="number"
            step="0.01"
            min="0.01"
            value={form.quantidadeMovimentada || ""}
            onChange={(e) => handleChange("quantidadeMovimentada", Number(e.target.value))}
            error={fieldErrors.quantidadeMovimentada}
            required
          />
          <TextField
            name="valorUnitario"
            label="Valor unitário"
            type="number"
            step="0.01"
            min="0.01"
            value={form.valorUnitario || ""}
            onChange={(e) => handleChange("valorUnitario", Number(e.target.value))}
            error={fieldErrors.valorUnitario}
            required
          />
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
          <TextField
            name="motivoMovimento"
            label="Motivo"
            value={form.motivoMovimento}
            onChange={(e) => handleChange("motivoMovimento", e.target.value)}
            error={fieldErrors.motivoMovimento}
            maxLength={50}
            required
          />

          <div className="form-actions">
            <Button type="submit" disabled={saving}>
              {saving ? "Salvando..." : "Registrar movimentação"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/movimentacoes")}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
