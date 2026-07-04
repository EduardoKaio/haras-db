import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  type AtendimentoInput,
  type MedicamentoAplicado,
  atendimentosApi,
} from "../api/atendimentos";
import { type Equino, equinosApi } from "../api/equinos";
import { type MedicoVeterinario, medicosVeterinariosApi } from "../api/medicosVeterinarios";
import { type ItemEstoque, itensEstoqueApi } from "../api/itensEstoque";
import { ApiError } from "../api/http";
import { Button } from "../components/ui/Button";
import { TextField } from "../components/ui/TextField";
import { Card } from "../components/ui/Card";
import { useFeedback } from "../components/ui/Feedback";

interface CoreForm {
  idPessoa: number;
  idEquino: number;
  valor: number;
  dataHora: string;
  diagnostico: string;
  motivo: string;
}

const emptyForm: CoreForm = {
  idPessoa: 0,
  idEquino: 0,
  valor: 0,
  dataHora: "",
  diagnostico: "",
  motivo: "",
};

export function AtendimentoFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const idAtendimento = id ? Number(id) : null;
  const isEdit = idAtendimento !== null;

  const [equinos, setEquinos] = useState<Equino[]>([]);
  const [veterinarios, setVeterinarios] = useState<MedicoVeterinario[]>([]);
  const [medicamentosOpcoes, setMedicamentosOpcoes] = useState<ItemEstoque[]>([]);

  const [form, setForm] = useState<CoreForm>(emptyForm);
  const [tratamentos, setTratamentos] = useState<string[]>([]);
  const [medicamentos, setMedicamentos] = useState<MedicamentoAplicado[]>([]);

  const [novoTratamento, setNovoTratamento] = useState("");
  const [novoMedId, setNovoMedId] = useState(0);
  const [novaDosagem, setNovaDosagem] = useState(0);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { notifySuccess, notifyError } = useFeedback();

  useEffect(() => {
    Promise.all([equinosApi.listar(), medicosVeterinariosApi.listar(), itensEstoqueApi.listar()])
      .then(([todosEquinos, todosVets, todosItens]) => {
        setEquinos(todosEquinos);
        setVeterinarios(todosVets);
        setMedicamentosOpcoes(todosItens.filter((item) => item.tipo === "MEDICAMENTO"));
      })
      .catch((err: ApiError) => setGeneralError(err.message))
      .then(() => {
        if (!isEdit) return;
        return atendimentosApi.buscar(idAtendimento).then((a) => {
          setForm({
            idPessoa: a.idPessoa,
            idEquino: a.idEquino,
            valor: a.valor,
            dataHora: a.dataHora.slice(0, 16),
            diagnostico: a.diagnostico,
            motivo: a.motivo,
          });
          setTratamentos(a.tratamentos);
          setMedicamentos(a.medicamentos);
        });
      })
      .catch((err: ApiError) => setGeneralError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleChange<K extends keyof CoreForm>(key: K, value: CoreForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  // Em edição, os filhos já existem no banco: recarrega listas após cada alteração via sub-recurso.
  async function recarregarFilhos() {
    if (!isEdit) return;
    const a = await atendimentosApi.buscar(idAtendimento);
    setTratamentos(a.tratamentos);
    setMedicamentos(a.medicamentos);
  }

  async function adicionarTratamento() {
    const texto = novoTratamento.trim();
    if (!texto) return;
    try {
      if (isEdit) {
        await atendimentosApi.adicionarTratamento(idAtendimento, texto);
        await recarregarFilhos();
      } else {
        if (tratamentos.includes(texto)) {
          notifyError("Este tratamento já foi adicionado.");
          return;
        }
        setTratamentos((prev) => [...prev, texto]);
      }
      setNovoTratamento("");
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  async function removerTratamento(texto: string) {
    try {
      if (isEdit) {
        await atendimentosApi.removerTratamento(idAtendimento, texto);
        await recarregarFilhos();
      } else {
        setTratamentos((prev) => prev.filter((t) => t !== texto));
      }
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  async function adicionarMedicamento() {
    if (!novoMedId) {
      notifyError("Selecione um medicamento.");
      return;
    }
    if (!(novaDosagem > 0)) {
      notifyError("Informe uma dosagem maior que zero.");
      return;
    }
    const opcao = medicamentosOpcoes.find((m) => m.idItemEstoque === novoMedId);
    if (!opcao) return;
    try {
      if (isEdit) {
        await atendimentosApi.adicionarMedicamento(idAtendimento, {
          idItemEstoque: novoMedId,
          dosagem: novaDosagem,
        });
        await recarregarFilhos();
      } else {
        if (medicamentos.some((m) => m.idItemEstoque === novoMedId)) {
          notifyError("Este medicamento já foi adicionado.");
          return;
        }
        setMedicamentos((prev) => [
          ...prev,
          {
            idItemEstoque: opcao.idItemEstoque,
            nome: opcao.nome,
            unidadeMedida: opcao.unidadeMedida,
            dosagem: novaDosagem,
          },
        ]);
      }
      setNovoMedId(0);
      setNovaDosagem(0);
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  async function removerMedicamento(idItemEstoque: number) {
    try {
      if (isEdit) {
        await atendimentosApi.removerMedicamento(idAtendimento, idItemEstoque);
        await recarregarFilhos();
      } else {
        setMedicamentos((prev) => prev.filter((m) => m.idItemEstoque !== idItemEstoque));
      }
    } catch (err) {
      notifyError((err as ApiError).message);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setGeneralError(null);
    setFieldErrors({});

    const erros: Record<string, string> = {};
    if (!form.idPessoa) erros.idPessoa = "Selecione um veterinário";
    if (!form.idEquino) erros.idEquino = "Selecione um equino";
    if (!form.dataHora) erros.dataHora = "Data/hora é obrigatória";
    if (!form.diagnostico.trim()) erros.diagnostico = "Diagnóstico é obrigatório";
    if (!form.motivo.trim()) erros.motivo = "Motivo é obrigatório";
    if (Object.keys(erros).length > 0) {
      setFieldErrors(erros);
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        // Tratamentos e medicamentos já foram persistidos via sub-recursos; o PUT salva só os campos base.
        const payload: AtendimentoInput = { ...form };
        await atendimentosApi.atualizar(idAtendimento, payload);
        notifySuccess("Atendimento atualizado com sucesso.");
      } else {
        const payload: AtendimentoInput = {
          ...form,
          tratamentos,
          medicamentos: medicamentos.map((m) => ({ idItemEstoque: m.idItemEstoque, dosagem: m.dosagem })),
        };
        await atendimentosApi.criar(payload);
        notifySuccess("Atendimento registrado com sucesso.");
      }
      navigate("/atendimentos");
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
          <h1>{isEdit ? "Editar atendimento" : "Novo atendimento"}</h1>
          <span className="page-header__subtitle">Consulta veterinária de um equino, com tratamentos e medicamentos</span>
        </div>
      </div>

      {generalError && <div className="alert alert-danger">{generalError}</div>}

      <Card>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="veterinario">Médico veterinário</label>
            <select
              id="veterinario"
              value={form.idPessoa || ""}
              onChange={(e) => handleChange("idPessoa", Number(e.target.value))}
              required
            >
              <option value="" disabled>
                Selecione um veterinário...
              </option>
              {veterinarios.map((vet) => (
                <option key={vet.idPessoa} value={vet.idPessoa}>
                  {vet.nomePessoa} (CRMV {vet.numCrmv}/{vet.ufCrmv})
                </option>
              ))}
            </select>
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
            name="motivo"
            label="Motivo"
            value={form.motivo}
            onChange={(e) => handleChange("motivo", e.target.value)}
            error={fieldErrors.motivo}
            maxLength={200}
            required
          />

          <div className="field">
            <label htmlFor="diagnostico">Diagnóstico</label>
            <textarea
              id="diagnostico"
              value={form.diagnostico}
              onChange={(e) => handleChange("diagnostico", e.target.value)}
              className={fieldErrors.diagnostico ? "has-error" : ""}
              rows={3}
              required
            />
            {fieldErrors.diagnostico && <span className="field__error">{fieldErrors.diagnostico}</span>}
          </div>

          <TextField
            name="valor"
            label="Valor (R$)"
            type="number"
            step="0.01"
            min="0"
            value={form.valor || ""}
            onChange={(e) => handleChange("valor", Number(e.target.value))}
            error={fieldErrors.valor}
            required
          />

          {/* ---- Tratamentos ---- */}
          <div className="field">
            <label>Tratamentos</label>
            {tratamentos.length === 0 ? (
              <span className="checkbox-group__meta">Nenhum tratamento adicionado.</span>
            ) : (
              <ul className="inline-list">
                {tratamentos.map((t) => (
                  <li key={t} className="inline-list__item">
                    <span>{t}</span>
                    <Button type="button" variant="danger" size="sm" onClick={() => removerTratamento(t)}>
                      Remover
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            <div className="inline-add">
              <input
                type="text"
                placeholder="Descreva um tratamento..."
                value={novoTratamento}
                onChange={(e) => setNovoTratamento(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    adicionarTratamento();
                  }
                }}
              />
              <Button type="button" variant="secondary" onClick={adicionarTratamento}>
                Adicionar
              </Button>
            </div>
          </div>

          {/* ---- Medicamentos aplicados ---- */}
          <div className="field">
            <label>Medicamentos aplicados</label>
            {medicamentos.length === 0 ? (
              <span className="checkbox-group__meta">Nenhum medicamento aplicado.</span>
            ) : (
              <ul className="inline-list">
                {medicamentos.map((m) => (
                  <li key={m.idItemEstoque} className="inline-list__item">
                    <span>
                      {m.nome} — {m.dosagem} {m.unidadeMedida}
                    </span>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => removerMedicamento(m.idItemEstoque)}
                    >
                      Remover
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            {medicamentosOpcoes.length === 0 ? (
              <span className="field__error">Nenhum item de estoque do tipo Medicamento cadastrado.</span>
            ) : (
              <div className="inline-add">
                <select value={novoMedId || ""} onChange={(e) => setNovoMedId(Number(e.target.value))}>
                  <option value="" disabled>
                    Selecione um medicamento...
                  </option>
                  {medicamentosOpcoes.map((m) => (
                    <option key={m.idItemEstoque} value={m.idItemEstoque}>
                      {m.nome} ({m.unidadeMedida}) — estoque: {m.quantidadeAtual}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Dosagem"
                  value={novaDosagem || ""}
                  onChange={(e) => setNovaDosagem(Number(e.target.value))}
                />
                <Button type="button" variant="secondary" onClick={adicionarMedicamento}>
                  Adicionar
                </Button>
              </div>
            )}
            <span className="checkbox-group__meta">
              A dosagem informada dá baixa automática na quantidade em estoque do medicamento.
            </span>
          </div>

          <div className="form-actions">
            <Button type="submit" disabled={saving}>
              {saving ? "Salvando..." : isEdit ? "Salvar alterações" : "Registrar atendimento"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/atendimentos")}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
