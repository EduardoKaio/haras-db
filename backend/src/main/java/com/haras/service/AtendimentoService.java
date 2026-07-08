package com.haras.service;

import com.haras.dto.AtendimentoRequest;
import com.haras.dto.AtendimentoResponse;
import com.haras.dto.MedicamentoAplicadoRequest;
import com.haras.dto.MedicamentoAplicadoResponse;
import com.haras.exception.ConflictException;
import com.haras.exception.NotFoundException;
import com.haras.model.Atendimento;
import com.haras.model.Movimentacao;
import com.haras.repository.AtendimentoRepository;
import com.haras.repository.AtendimentoRepository.AtendimentoRow;
import com.haras.repository.AtendimentoRepository.MedicamentoAplicadoRow;
import com.haras.repository.EquinoRepository;
import com.haras.repository.ItemEstoqueRepository;
import com.haras.repository.ItemEstoqueRepository.ItemEstoqueRow;
import com.haras.repository.MedicamentoRepository;
import com.haras.repository.MedicoVeterinarioRepository;
import com.haras.repository.MovimentacaoRepository;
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
    private final MovimentacaoRepository movimentacaoRepository;

    public AtendimentoService(AtendimentoRepository atendimentoRepository,
            MedicoVeterinarioRepository medicoVeterinarioRepository,
            EquinoRepository equinoRepository,
            MedicamentoRepository medicamentoRepository,
            ItemEstoqueRepository itemEstoqueRepository,
            MovimentacaoRepository movimentacaoRepository) {
        this.atendimentoRepository = atendimentoRepository;
        this.medicoVeterinarioRepository = medicoVeterinarioRepository;
        this.equinoRepository = equinoRepository;
        this.medicamentoRepository = medicamentoRepository;
        this.itemEstoqueRepository = itemEstoqueRepository;
        this.movimentacaoRepository = movimentacaoRepository;
    }

    // ---- Atendimento ----

    public List<AtendimentoResponse> listar(String busca, Double valorMin, Double valorMax) {
        if ((busca == null || busca.isBlank()) && valorMin == null && valorMax == null) {
            return atendimentoRepository.findAll().stream().map(this::toResponse).toList();
        }
        return atendimentoRepository.findAllFiltered(busca, valorMin, valorMax).stream().map(this::toResponse).toList();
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
        // O PUT atualiza apenas os campos principais; tratamentos e medicamentos são
        // geridos pelos sub-recursos.
        Atendimento atendimento = new Atendimento(
                id, request.valor(), request.dataHora(), request.diagnostico(), request.motivo(),
                request.idPessoa(), request.idEquino());
        atendimentoRepository.update(id, atendimento);
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public void excluir(int id) {
        buscarOuFalhar(id);
        // Estorna ao estoque a dosagem de cada medicamento aplicado antes de apagar os
        // vínculos.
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
        // Estorna ao estoque a dosagem que havia sido baixada quando o medicamento foi
        // aplicado.
        estornarEstoque(idItemEstoque, dosagem);
        atendimentoRepository.removerMedicamento(idAtendimento, idItemEstoque);
    }

    private void adicionarMedicamentoInterno(int idAtendimento, int idItemEstoque, double dosagem) {
        // Precisa ser um Medicamento de fato (não basta existir em ItemEstoque, ex.:
        // poderia ser Alimento).
        if (!medicamentoRepository.existsById(idItemEstoque)) {
            throw new NotFoundException(
                    "Item de estoque " + idItemEstoque + " não é um Medicamento cadastrado");
        }
        if (atendimentoRepository.existsMedicamento(idAtendimento, idItemEstoque)) {
            throw new ConflictException("Este medicamento já foi aplicado neste atendimento");
        }
        ItemEstoqueRow item = itemEstoqueRepository.findById(idItemEstoque)
                .orElseThrow(() -> new NotFoundException("Item de estoque não encontrado: " + idItemEstoque));

        // Conversão de unidades: convertemos ambas para gramas (ou unidade base) para
        // subtrair,
        // e depois convertemos a diferença de volta para "unidades" usando o conteúdo
        // do item.
        var quantidadeAtualConvertida = convertToGrams(item.unidadeMedida(),
                (item.quantidadeAtual() * item.conteudo()));
        var quantidadeUsadaConvertida = convertToGrams(item.unidadeMedida(), dosagem); // assumindo que a dosagem do
                                                                                       // request tem a mesma unidade,
                                                                                       // ou poderíamos passar a unidade
                                                                                       // no request. Para manter
                                                                                       // compatibilidade com
                                                                                       // Atendimento que não manda
                                                                                       // unidade na request,
                                                                                       // assumiremos que "dosagem" está
                                                                                       // na mesma unidade do banco (ex:
                                                                                       // mL, mg) ou em gramas. Na
                                                                                       // verdade, vamos assumir que
                                                                                       // 'dosagem' vem na
                                                                                       // unidade_medida do item, então
                                                                                       // convertemos de acordo.

        double novaQuantidadeConvertida = quantidadeAtualConvertida - quantidadeUsadaConvertida;
        if (novaQuantidadeConvertida < 0) {
            throw new ConflictException("Quantidade em estoque insuficiente para este medicamento");
        }

        double novaQuantidadeUnidades = convertFromGrams(item.unidadeMedida(), novaQuantidadeConvertida,
                item.conteudo());
        var quantidadeMovimentada = item.quantidadeAtual() - novaQuantidadeUnidades;

        atendimentoRepository.inserirMedicamento(idAtendimento, idItemEstoque, dosagem);
        itemEstoqueRepository.atualizarQuantidade(idItemEstoque, novaQuantidadeUnidades);

        // Registra movimentação de saída automática
        Movimentacao movimentacao = new Movimentacao(
                null, 0.0, quantidadeMovimentada, java.time.LocalDateTime.now(),
                "SAIDA", "Aplicação de medicamento em atendimento", idItemEstoque);
        movimentacaoRepository.insert(movimentacao);
    }

    private void estornarEstoque(int idItemEstoque, double dosagem) {
        ItemEstoqueRow item = itemEstoqueRepository.findById(idItemEstoque)
                .orElseThrow(() -> new NotFoundException("Item de estoque não encontrado: " + idItemEstoque));
        // Estorna usando a mesma lógica (somando ao invés de subtrair)
        var quantidadeAtualConvertida = convertToGrams(item.unidadeMedida(),
                (item.quantidadeAtual() * item.conteudo()));
        var quantidadeUsadaConvertida = convertToGrams(item.unidadeMedida(), dosagem);

        double novaQuantidadeConvertida = quantidadeAtualConvertida + quantidadeUsadaConvertida;
        double novaQuantidadeUnidades = convertFromGrams(item.unidadeMedida(), novaQuantidadeConvertida,
                item.conteudo());

        itemEstoqueRepository.atualizarQuantidade(idItemEstoque, novaQuantidadeUnidades);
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

    private Double convertToGrams(String unidadeMedida, double quantidade) {
        if (unidadeMedida == null)
            return quantidade;
        switch (unidadeMedida.toLowerCase()) {
            case "kg":
            case "l":
                return quantidade * 1000;
            case "mg":
            case "ml":
                return quantidade / 1000;
            case "g":
                return quantidade;
            case "t":
                return quantidade * 1000000;
        }
        return quantidade;
    }

    private Double convertFromGrams(String unidadeMedida, double quantidadeEmGramas, Double conteudo) {
        if (conteudo == null || conteudo == 0.0) {
            conteudo = 1.0;
        }
        if (unidadeMedida == null)
            return quantidadeEmGramas / conteudo;
        switch (unidadeMedida.toLowerCase()) {
            case "kg":
            case "l":
                return (quantidadeEmGramas / 1000) / conteudo;
            case "mg":
            case "ml":
                return (quantidadeEmGramas * 1000) / conteudo;
            case "g":
                return quantidadeEmGramas / conteudo;
            case "t":
                return (quantidadeEmGramas / 1000000) / conteudo;
        }
        return quantidadeEmGramas / conteudo;
    }
}
