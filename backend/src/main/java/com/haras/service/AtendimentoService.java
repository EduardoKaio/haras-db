package com.haras.service;

import com.haras.dto.AtendimentoRequest;
import com.haras.dto.AtendimentoResponse;
import com.haras.dto.MedicamentoAplicadoRequest;
import com.haras.dto.MedicamentoAplicadoResponse;
import com.haras.exception.ConflictException;
import com.haras.exception.NotFoundException;
import com.haras.model.Atendimento;
import com.haras.repository.AtendimentoRepository;
import com.haras.repository.AtendimentoRepository.AtendimentoRow;
import com.haras.repository.AtendimentoRepository.MedicamentoAplicadoRow;
import com.haras.repository.EquinoRepository;
import com.haras.repository.ItemEstoqueRepository;
import com.haras.repository.ItemEstoqueRepository.ItemEstoqueRow;
import com.haras.repository.MedicamentoRepository;
import com.haras.repository.MedicoVeterinarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AtendimentoService {

    private final AtendimentoRepository atendimentoRepository;
    private final MedicoVeterinarioRepository medicoVeterinarioRepository;
    private final EquinoRepository equinoRepository;
    private final MedicamentoRepository medicamentoRepository;
    private final ItemEstoqueRepository itemEstoqueRepository;

    public AtendimentoService(AtendimentoRepository atendimentoRepository,
                              MedicoVeterinarioRepository medicoVeterinarioRepository,
                              EquinoRepository equinoRepository,
                              MedicamentoRepository medicamentoRepository,
                              ItemEstoqueRepository itemEstoqueRepository) {
        this.atendimentoRepository = atendimentoRepository;
        this.medicoVeterinarioRepository = medicoVeterinarioRepository;
        this.equinoRepository = equinoRepository;
        this.medicamentoRepository = medicamentoRepository;
        this.itemEstoqueRepository = itemEstoqueRepository;
    }

    // ---- Atendimento ----

    public List<AtendimentoResponse> listar() {
        return atendimentoRepository.findAll().stream().map(this::toResponse).toList();
    }

    public AtendimentoResponse buscar(int id) {
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public AtendimentoResponse criar(AtendimentoRequest request) {
        validarVeterinarioEEquino(request.idPessoa(), request.idEquino());

        Atendimento atendimento = new Atendimento(
                null, request.valor(), request.dataHora(), request.diagnostico(), request.motivo(),
                request.idPessoa(), request.idEquino());
        int id = atendimentoRepository.insert(atendimento);

        if (request.tratamentos() != null) {
            request.tratamentos().stream()
                    .map(t -> t == null ? "" : t.trim())
                    .filter(t -> !t.isBlank())
                    .distinct()
                    .forEach(t -> adicionarTratamentoInterno(id, t));
        }
        if (request.medicamentos() != null) {
            for (MedicamentoAplicadoRequest med : request.medicamentos()) {
                adicionarMedicamentoInterno(id, med.idItemEstoque(), med.dosagem());
            }
        }
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public AtendimentoResponse atualizar(int id, AtendimentoRequest request) {
        buscarOuFalhar(id);
        validarVeterinarioEEquino(request.idPessoa(), request.idEquino());
        // O PUT atualiza apenas os campos principais; tratamentos e medicamentos são geridos pelos sub-recursos.
        Atendimento atendimento = new Atendimento(
                id, request.valor(), request.dataHora(), request.diagnostico(), request.motivo(),
                request.idPessoa(), request.idEquino());
        atendimentoRepository.update(id, atendimento);
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public void excluir(int id) {
        buscarOuFalhar(id);
        // Estorna ao estoque a dosagem de cada medicamento aplicado antes de apagar os vínculos.
        for (MedicamentoAplicadoRow med : atendimentoRepository.listarMedicamentos(id)) {
            estornarEstoque(med.idItemEstoque(), med.dosagem());
            atendimentoRepository.removerMedicamento(id, med.idItemEstoque());
        }
        atendimentoRepository.removerTodosTratamentos(id);
        atendimentoRepository.delete(id);
    }

    // ---- Tratamentos ----

    public List<String> listarTratamentos(int idAtendimento) {
        buscarOuFalhar(idAtendimento);
        return atendimentoRepository.listarTratamentos(idAtendimento);
    }

    @Transactional
    public void adicionarTratamento(int idAtendimento, String tratamento) {
        buscarOuFalhar(idAtendimento);
        String texto = tratamento == null ? "" : tratamento.trim();
        if (texto.isBlank()) {
            throw new ConflictException("Descrição do tratamento não pode ser vazia");
        }
        adicionarTratamentoInterno(idAtendimento, texto);
    }

    @Transactional
    public void removerTratamento(int idAtendimento, String tratamento) {
        buscarOuFalhar(idAtendimento);
        if (!atendimentoRepository.existsTratamento(idAtendimento, tratamento)) {
            throw new NotFoundException("Tratamento não encontrado neste atendimento");
        }
        atendimentoRepository.removerTratamento(idAtendimento, tratamento);
    }

    private void adicionarTratamentoInterno(int idAtendimento, String texto) {
        if (atendimentoRepository.existsTratamento(idAtendimento, texto)) {
            throw new ConflictException("Este tratamento já foi registrado neste atendimento");
        }
        atendimentoRepository.inserirTratamento(idAtendimento, texto);
    }

    // ---- Medicamentos aplicados ----

    public List<MedicamentoAplicadoResponse> listarMedicamentos(int idAtendimento) {
        buscarOuFalhar(idAtendimento);
        return atendimentoRepository.listarMedicamentos(idAtendimento).stream()
                .map(this::toMedicamentoResponse).toList();
    }

    @Transactional
    public void adicionarMedicamento(int idAtendimento, MedicamentoAplicadoRequest request) {
        buscarOuFalhar(idAtendimento);
        adicionarMedicamentoInterno(idAtendimento, request.idItemEstoque(), request.dosagem());
    }

    @Transactional
    public void removerMedicamento(int idAtendimento, int idItemEstoque) {
        buscarOuFalhar(idAtendimento);
        double dosagem = atendimentoRepository.dosagemDoMedicamento(idAtendimento, idItemEstoque)
                .orElseThrow(() -> new NotFoundException("Medicamento não aplicado neste atendimento"));
        // Estorna ao estoque a dosagem que havia sido baixada quando o medicamento foi aplicado.
        estornarEstoque(idItemEstoque, dosagem);
        atendimentoRepository.removerMedicamento(idAtendimento, idItemEstoque);
    }

    private void adicionarMedicamentoInterno(int idAtendimento, int idItemEstoque, double dosagem) {
        // Precisa ser um Medicamento de fato (não basta existir em ItemEstoque, ex.: poderia ser Alimento).
        if (!medicamentoRepository.existsById(idItemEstoque)) {
            throw new NotFoundException(
                    "Item de estoque " + idItemEstoque + " não é um Medicamento cadastrado");
        }
        if (atendimentoRepository.existsMedicamento(idAtendimento, idItemEstoque)) {
            throw new ConflictException("Este medicamento já foi aplicado neste atendimento");
        }
        ItemEstoqueRow item = itemEstoqueRepository.findById(idItemEstoque)
                .orElseThrow(() -> new NotFoundException("Item de estoque não encontrado: " + idItemEstoque));

        // Decisão de negócio (RF11): aplicar um medicamento num atendimento é consumo de estoque,
        // equivalente a uma saída. Baixamos quantidade_atual pela dosagem, sem permitir estoque negativo.
        double novaQuantidade = item.quantidadeAtual() - dosagem;
        if (novaQuantidade < 0) {
            throw new ConflictException("Quantidade em estoque insuficiente para este medicamento");
        }
        atendimentoRepository.inserirMedicamento(idAtendimento, idItemEstoque, dosagem);
        itemEstoqueRepository.atualizarQuantidade(idItemEstoque, novaQuantidade);
    }

    private void estornarEstoque(int idItemEstoque, double dosagem) {
        ItemEstoqueRow item = itemEstoqueRepository.findById(idItemEstoque)
                .orElseThrow(() -> new NotFoundException("Item de estoque não encontrado: " + idItemEstoque));
        itemEstoqueRepository.atualizarQuantidade(idItemEstoque, item.quantidadeAtual() + dosagem);
    }

    // ---- Helpers ----

    private void validarVeterinarioEEquino(int idPessoa, int idEquino) {
        if (!medicoVeterinarioRepository.existsById(idPessoa)) {
            throw new NotFoundException("Médico veterinário não encontrado: " + idPessoa);
        }
        if (equinoRepository.findById(idEquino).isEmpty()) {
            throw new NotFoundException("Equino não encontrado: " + idEquino);
        }
    }

    private AtendimentoRow buscarOuFalhar(int id) {
        return atendimentoRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Atendimento não encontrado: " + id));
    }

    private AtendimentoResponse toResponse(AtendimentoRow row) {
        int id = row.idAtendimento();
        return new AtendimentoResponse(
                id, row.idPessoa(), row.nomeVeterinario(), row.idEquino(), row.nomeEquino(),
                row.valor(), row.dataHora(), row.diagnostico(), row.motivo(),
                atendimentoRepository.listarTratamentos(id),
                atendimentoRepository.listarMedicamentos(id).stream().map(this::toMedicamentoResponse).toList());
    }

    private MedicamentoAplicadoResponse toMedicamentoResponse(MedicamentoAplicadoRow row) {
        return new MedicamentoAplicadoResponse(
                row.idItemEstoque(), row.nome(), row.unidadeMedida(), row.dosagem());
    }
}
