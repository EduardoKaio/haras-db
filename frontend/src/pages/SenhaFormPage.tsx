import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { type SenhaInput, senhasApi } from "../api/senhas";
import { type Competidor, competidoresApi } from "../api/competidores";
import { type Competicao, competicoesApi } from "../api/competicoes";
import { type Categoria, categoriasApi } from "../api/categorias";
import { type Equino, equinosApi } from "../api/equinos";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { TextField } from "../components/ui/TextField";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

interface FormState {
  idPessoa: number;
  idCompeticao: number;
  idCategoria: number;
  idEquino: number;
  numero: string;
  valor: string;
}

const emptyForm: FormState = {
  idPessoa: 0,
  idCompeticao: 0,
  idCategoria: 0,
  idEquino: 0,
  numero: "",
  valor: "",
};

export function SenhaFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const idSenha = id ? Number(id) : null;
  const isEdit = idSenha !== null;

  const [competidores, setCompetidores] = useState<Competidor[]>([]);
  const [competicoes, setCompeticoes] = useState<Competicao[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [equinos, setEquinos] = useState<Equino[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { notifySuccess, notifyError } = useFeedback();

  useEffect(() => {
    Promise.all([
      competidoresApi.listar(),
      competicoesApi.listar(),
      categoriasApi.listar(),
      equinosApi.listar(),
    ])
      .then(([todosCompetidores, todasCompeticoes, todasCategorias, todosEquinos]) => {
        setCompetidores(todosCompetidores);
        setCompeticoes(todasCompeticoes);
        setCategorias(todasCategorias);
        setEquinos(todosEquinos);
      })
      .catch((err: ApiError) => setGeneralError(err.message))
      .then(() => {
        if (!isEdit) return;
        return senhasApi.buscar(idSenha).then((s) => {
          setForm({
            idPessoa: s.idPessoa,
            idCompeticao: s.idCompeticao,
            idCategoria: s.idCategoria,
            idEquino: s.idEquino,
            numero: String(s.numero),
            valor: s.valor === null ? "" : String(s.valor),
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
    if (!form.idPessoa) erros.idPessoa = "Selecione um competidor";
    if (!form.idCompeticao) erros.idCompeticao = "Selecione uma competição";
    if (!form.idCategoria) erros.idCategoria = "Selecione uma categoria";
    if (!form.idEquino) erros.idEquino = "Selecione um equino";
    if (!form.numero) erros.numero = "Número é obrigatório";
    if (Object.keys(erros).length > 0) {
      setFieldErrors(erros);
      return;
    }

    const payload: SenhaInput = {
      idPessoa: form.idPessoa,
      idCompeticao: form.idCompeticao,
      idCategoria: form.idCategoria,
      idEquino: form.idEquino,
      numero: Number(form.numero),
      valor: form.valor === "" ? null : Number(form.valor),
    };

    setSaving(true);
    try {
      if (isEdit) {
        await senhasApi.atualizar(idSenha, payload);
        notifySuccess("Inscrição atualizada com sucesso.");
      } else {
        await senhasApi.criar(payload);
        notifySuccess("Inscrição registrada com sucesso.");
      }
      navigate("/senhas");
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
          <h1>{isEdit ? "Editar inscrição" : "Nova inscrição"}</h1>
          <span className="page-header__subtitle">
            Vincule um competidor e equino a uma competição e categoria
          </span>
        </div>
      </div>

      {generalError && <div className="alert alert-danger">{generalError}</div>}

      <Card>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="competidor">Competidor</label>
            <select
              id="competidor"
              value={form.idPessoa || ""}
              onChange={(e) => handleChange("idPessoa", Number(e.target.value))}
              required
            >
              <option value="" disabled>
                Selecione um competidor...
              </option>
              {competidores.map((c) => (
                <option key={c.idPessoa} value={c.idPessoa}>
                  {c.nomePessoa} ({c.emailPessoa})
                </option>
              ))}
            </select>
            {competidores.length === 0 && (
              <span className="field__error">Nenhum competidor cadastrado. Cadastre um competidor primeiro.</span>
            )}
            {fieldErrors.idPessoa && <span className="field__error">{fieldErrors.idPessoa}</span>}
          </div>

          <div className="field">
            <label htmlFor="competicao">Competição</label>
            <select
              id="competicao"
              value={form.idCompeticao || ""}
              onChange={(e) => handleChange("idCompeticao", Number(e.target.value))}
              required
            >
              <option value="" disabled>
                Selecione uma competição...
              </option>
              {competicoes.map((c) => (
                <option key={c.idCompeticao} value={c.idCompeticao}>
                  {c.nome} — {c.cidade}/{c.uf}
                </option>
              ))}
            </select>
            {fieldErrors.idCompeticao && <span className="field__error">{fieldErrors.idCompeticao}</span>}
          </div>

          <div className="field">
            <label htmlFor="categoria">Categoria</label>
            <select
              id="categoria"
              value={form.idCategoria || ""}
              onChange={(e) => handleChange("idCategoria", Number(e.target.value))}
              required
            >
              <option value="" disabled>
                Selecione uma categoria...
              </option>
              {categorias.map((cat) => (
                <option key={cat.idCategoria} value={cat.idCategoria}>
                  {cat.nome}
                </option>
              ))}
            </select>
            {fieldErrors.idCategoria && <span className="field__error">{fieldErrors.idCategoria}</span>}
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
              {equinos.map((eq) => (
                <option key={eq.idEquino} value={eq.idEquino}>
                  {eq.nome} ({eq.registro})
                </option>
              ))}
            </select>
            {fieldErrors.idEquino && <span className="field__error">{fieldErrors.idEquino}</span>}
          </div>

          <TextField
            name="numero"
            label="Número da senha"
            type="number"
            placeholder="Número sequencial da inscrição"
            value={form.numero}
            onChange={(e) => handleChange("numero", e.target.value)}
            error={fieldErrors.numero}
            required
          />

          <TextField
            name="valor"
            label="Valor da inscrição (opcional)"
            type="number"
            step="0.01"
            placeholder="Valor pago pela inscrição"
            value={form.valor}
            onChange={(e) => handleChange("valor", e.target.value)}
            error={fieldErrors.valor}
          />

          <div className="form-actions">
            <Button type="submit" disabled={saving}>
              {saving ? "Salvando..." : isEdit ? "Salvar alterações" : "Registrar inscrição"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/senhas")}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
