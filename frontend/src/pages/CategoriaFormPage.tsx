import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { type CategoriaInput, categoriasApi } from "../api/categorias";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { TextField } from "../components/ui/TextField";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

export function CategoriaFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const idCategoria = id ? Number(id) : null;
  const isEdit = idCategoria !== null;

  const [nome, setNome] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const { notifySuccess, notifyError } = useFeedback();

  useEffect(() => {
    if (!isEdit) return;
    categoriasApi
      .buscar(idCategoria)
      .then((c) => setNome(c.nome))
      .catch((err: ApiError) => setGeneralError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setGeneralError(null);
    setFieldErrors({});

    if (!nome.trim()) {
      setFieldErrors({ nome: "Nome é obrigatório" });
      return;
    }

    const payload: CategoriaInput = { nome: nome.trim() };

    setSaving(true);
    try {
      if (isEdit) {
        await categoriasApi.atualizar(idCategoria, payload);
        notifySuccess("Categoria atualizada com sucesso.");
      } else {
        await categoriasApi.criar(payload);
        notifySuccess("Categoria cadastrada com sucesso.");
      }
      navigate("/categorias");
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
          <h1>{isEdit ? "Editar categoria" : "Nova categoria"}</h1>
          <span className="page-header__subtitle">Categoria de competição</span>
        </div>
      </div>

      {generalError && <div className="alert alert-danger">{generalError}</div>}

      <Card>
        <form onSubmit={handleSubmit}>
          <TextField
            name="nome"
            label="Nome"
            placeholder="Nome da categoria"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            error={fieldErrors.nome}
            maxLength={45}
            required
          />

          <div className="form-actions">
            <Button type="submit" disabled={saving}>
              {saving ? "Salvando..." : isEdit ? "Salvar alterações" : "Cadastrar categoria"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/categorias")}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
