import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { type ItemEstoqueInput, itensEstoqueApi } from "../api/itensEstoque";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { TextField } from "../components/ui/TextField";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

const emptyForm: ItemEstoqueInput = {
  nome: "",
  unidadeMedida: "",
  dataValidade: "",
  quantidadeAtual: 0,
  tipo: "MEDICAMENTO",
  conteudo: 0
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

export function ItemEstoqueFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState<ItemEstoqueInput>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const { notifySuccess, notifyError } = useFeedback();

  useEffect(() => {
    if (!isEdit) return;
    itensEstoqueApi
      .buscar(Number(id))
      .then((item) => {
        setForm({
          nome: item.nome,
          unidadeMedida: item.unidadeMedida,
          dataValidade: item.dataValidade,
          quantidadeAtual: 0,
          tipo: item.tipo,
          conteudo: item.conteudo
        });
      })
      .catch((err: ApiError) => setGeneralError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  function handleChange<K extends keyof ItemEstoqueInput>(key: K, value: ItemEstoqueInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setGeneralError(null);
    setFieldErrors({});
    try {
      if (isEdit) {
        await itensEstoqueApi.atualizar(Number(id), form);
      } else {
        await itensEstoqueApi.criar(form);
      }
      notifySuccess(isEdit ? "Item de estoque editado com sucesso." : "Item de estoque criado com sucesso.");
      navigate("/itens-estoque");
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
          <h1>{isEdit ? "Editar item de estoque" : "Novo item de estoque"}</h1>
        </div>
      </div>

      {generalError && <div className="alert alert-danger">{generalError}</div>}

      <Card>
        <form onSubmit={handleSubmit}>
          <TextField
            name="nome"
            label="Nome"
            value={form.nome}
            onChange={(e) => handleChange("nome", e.target.value)}
            error={fieldErrors.nome}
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

          <TextField
            name="conteudo"
            label="Conteúdo (Quanto de medicamento/alimento contém em cada unidade)"
            type="number"
            step="0.01"
            min="0.01"
            value={form.conteudo || ""}
            onChange={(e) => handleChange("conteudo", Number(e.target.value))}
            error={fieldErrors.conteudo}
            required
          />

          <TextField
            name="dataValidade"
            label="Data de validade"
            type="date"
            value={form.dataValidade}
            onChange={(e) => handleChange("dataValidade", e.target.value)}
            error={fieldErrors.dataValidade}
            required
          />

          <div className="field">
            <label htmlFor="tipo">Tipo</label>
            <select
              id="tipo"
              value={form.tipo}
              onChange={(e) => handleChange("tipo", e.target.value as ItemEstoqueInput["tipo"])}
              disabled={isEdit}
              required
            >
              <option value="MEDICAMENTO">Medicamento</option>
              <option value="ALIMENTO">Alimento</option>
            </select>
            {isEdit && (
              <span className="page-header__subtitle">O tipo não pode ser alterado após o cadastro.</span>
            )}
            {fieldErrors.tipo && <span className="field__error">{fieldErrors.tipo}</span>}
          </div>

          <div className="form-actions">
            <Button type="submit" disabled={saving}>
              {saving ? "Salvando..." : "Salvar"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/itens-estoque")}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
