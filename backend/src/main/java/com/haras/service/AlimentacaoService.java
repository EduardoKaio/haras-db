package com.haras.service;

import com.haras.dto.AlimentacaoRequest;
import com.haras.dto.AlimentacaoResponse;
import com.haras.exception.ConflictException;
import com.haras.exception.NotFoundException;
import com.haras.model.Alimentacao;
import com.haras.model.Movimentacao;
import com.haras.repository.AlimentacaoRepository;
import com.haras.repository.AlimentacaoRepository.AlimentacaoRow;
import com.haras.repository.AlimentoRepository;
import com.haras.repository.EquinoRepository;
import com.haras.repository.ItemEstoqueRepository;
import com.haras.repository.ItemEstoqueRepository.ItemEstoqueRow;
import com.haras.repository.MovimentacaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AlimentacaoService {

    private final AlimentacaoRepository alimentacaoRepository;
    private final EquinoRepository equinoRepository;
    private final AlimentoRepository alimentoRepository;
    private final ItemEstoqueRepository itemEstoqueRepository;
    private final MovimentacaoRepository movimentacaoRepository;

    public AlimentacaoService(AlimentacaoRepository alimentacaoRepository, EquinoRepository equinoRepository,
            AlimentoRepository alimentoRepository, ItemEstoqueRepository itemEstoqueRepository,
            MovimentacaoRepository movimentacaoRepository) {
        this.alimentacaoRepository = alimentacaoRepository;
        this.equinoRepository = equinoRepository;
        this.alimentoRepository = alimentoRepository;
        this.itemEstoqueRepository = itemEstoqueRepository;
        this.movimentacaoRepository = movimentacaoRepository;
    }

    public List<AlimentacaoResponse> listar(String busca) {
        if (busca == null || busca.isBlank()) {
            return alimentacaoRepository.findAll().stream().map(this::toResponse).toList();
        }
        return alimentacaoRepository.findAllFiltered(busca).stream().map(this::toResponse).toList();
    }

    public AlimentacaoResponse buscar(int id) {
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public AlimentacaoResponse criar(AlimentacaoRequest request) {
        if (equinoRepository.findById(request.idEquino()).isEmpty()) {
            throw new NotFoundException("Equino não encontrado: " + request.idEquino());
        }
        // Precisa ser um Alimento de fato (não basta existir em ItemEstoque, ex.:
        // poderia ser Medicamento).
        if (!alimentoRepository.existsById(request.idItemEstoque())) {
            throw new NotFoundException(
                    "Item de estoque " + request.idItemEstoque() + " não é um Alimento cadastrado");
        }
        ItemEstoqueRow item = itemEstoqueRepository.findById(request.idItemEstoque())
                .orElseThrow(() -> new NotFoundException(
                        "Item de estoque não encontrado: " + request.idItemEstoque()));

        // Decisão de negócio: alimentar um equino é consumo de um item do estoque,
        // semanticamente
        // equivalente a uma saída em Movimentacao. Por isso decrementamos
        // quantidade_atual do
        // Alimento aqui também, mantendo a invariante de não permitir estoque negativo.
        double conteudo = conteudoEfetivo(item.conteudo());
        var quantidadeAtualConvertida = convertToGrams(item.unidadeMedida(),
                (item.quantidadeAtual() * conteudo));

        var quantidadeUsadaConvertida = convertToGrams(request.unidadeMedida(), request.quantidade());

        double novaQuantidade = quantidadeAtualConvertida - quantidadeUsadaConvertida;
        if (novaQuantidade < 0) {
            throw new ConflictException("Quantidade em estoque insuficiente para esta alimentação");
        }

        novaQuantidade = convertFromGrams(item.unidadeMedida(), novaQuantidade, conteudo);
        var quantidadeMovimentada = item.quantidadeAtual() - novaQuantidade;

        Alimentacao alimentacao = new Alimentacao(
                null, request.quantidade(), request.dataHora(), request.idEquino(), request.idItemEstoque(),
                request.unidadeMedida());
        int id = alimentacaoRepository.insert(alimentacao);
        itemEstoqueRepository.atualizarQuantidade(request.idItemEstoque(), novaQuantidade);

        // Registra movimentação de saída automática
        Movimentacao movimentacao = new Movimentacao(
                null, 0.0, quantidadeMovimentada, request.dataHora(),
                "SAIDA", "Alimentação de equino", request.idItemEstoque());
        movimentacaoRepository.insert(movimentacao);

        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public void excluir(int id) {
        AlimentacaoRow row = buscarOuFalhar(id);
        // Estorna a baixa de estoque causada por esta alimentação antes de excluí-la.
        ItemEstoqueRow item = itemEstoqueRepository.findById(row.idItemEstoque())
                .orElseThrow(() -> new NotFoundException("Item de estoque não encontrado: " + row.idItemEstoque()));
        itemEstoqueRepository.atualizarQuantidade(row.idItemEstoque(), item.quantidadeAtual() + row.quantidade());
        alimentacaoRepository.delete(id);
    }

    // Itens antigos podem ter conteúdo = 0 (default de migração antes do campo
    // existir); tratamos como 1 para não zerar o estoque na multiplicação.
    private double conteudoEfetivo(Double conteudo) {
        return (conteudo == null || conteudo <= 0.0) ? 1.0 : conteudo;
    }

    private AlimentacaoRow buscarOuFalhar(int id) {
        return alimentacaoRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Alimentação não encontrada: " + id));
    }

    private AlimentacaoResponse toResponse(AlimentacaoRow row) {
        return new AlimentacaoResponse(
                row.idAlimentacao(), row.idEquino(), row.nomeEquino(), row.idItemEstoque(),
                row.nomeItemEstoque(), row.quantidade(), row.dataHora(), row.unidadeMedida());
    }

    private Double convertToGrams(String unidadeMedida, double quantidade) {
        switch (unidadeMedida.toLowerCase()) {
            case "kg":
                return quantidade * 1000; // Convert kg to g
            case "mg":
                return quantidade / 1000; // Convert mg to g
            case "g":
                // Already in g, do nothing
                return quantidade;
            case "t":
                return quantidade * 1000000; // Convert t to g
        }
        return quantidade;
    }

    private Double convertFromGrams(String unidadeMedida, double quantidadeEmGramas, Double conteudo) {
        if (conteudo == null || conteudo == 0.0) {
            conteudo = 1.0;
        }
        switch (unidadeMedida.toLowerCase()) {
            case "kg":
                return (quantidadeEmGramas / 1000) / conteudo; // Convert g to kg
            case "mg":
                return (quantidadeEmGramas * 1000) / conteudo; // Convert g to mg
            case "g":
                // Already in g, do nothing
                return quantidadeEmGramas / conteudo;
            case "t":
                return (quantidadeEmGramas / 1000000) / conteudo; // Convert g to t
        }
        return quantidadeEmGramas / conteudo;
    }
}
