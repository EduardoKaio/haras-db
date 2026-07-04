package com.haras.service;

import com.haras.dto.AlimentacaoRequest;
import com.haras.dto.AlimentacaoResponse;
import com.haras.exception.ConflictException;
import com.haras.exception.NotFoundException;
import com.haras.model.Alimentacao;
import com.haras.repository.AlimentacaoRepository;
import com.haras.repository.AlimentacaoRepository.AlimentacaoRow;
import com.haras.repository.AlimentoRepository;
import com.haras.repository.EquinoRepository;
import com.haras.repository.ItemEstoqueRepository;
import com.haras.repository.ItemEstoqueRepository.ItemEstoqueRow;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AlimentacaoService {

    private final AlimentacaoRepository alimentacaoRepository;
    private final EquinoRepository equinoRepository;
    private final AlimentoRepository alimentoRepository;
    private final ItemEstoqueRepository itemEstoqueRepository;

    public AlimentacaoService(AlimentacaoRepository alimentacaoRepository, EquinoRepository equinoRepository,
                               AlimentoRepository alimentoRepository, ItemEstoqueRepository itemEstoqueRepository) {
        this.alimentacaoRepository = alimentacaoRepository;
        this.equinoRepository = equinoRepository;
        this.alimentoRepository = alimentoRepository;
        this.itemEstoqueRepository = itemEstoqueRepository;
    }

    public List<AlimentacaoResponse> listar() {
        return alimentacaoRepository.findAll().stream().map(this::toResponse).toList();
    }

    public AlimentacaoResponse buscar(int id) {
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public AlimentacaoResponse criar(AlimentacaoRequest request) {
        if (equinoRepository.findById(request.idEquino()).isEmpty()) {
            throw new NotFoundException("Equino não encontrado: " + request.idEquino());
        }
        // Precisa ser um Alimento de fato (não basta existir em ItemEstoque, ex.: poderia ser Medicamento).
        if (!alimentoRepository.existsById(request.idItemEstoque())) {
            throw new NotFoundException(
                    "Item de estoque " + request.idItemEstoque() + " não é um Alimento cadastrado");
        }
        ItemEstoqueRow item = itemEstoqueRepository.findById(request.idItemEstoque())
                .orElseThrow(() -> new NotFoundException(
                        "Item de estoque não encontrado: " + request.idItemEstoque()));

        // Decisão de negócio: alimentar um equino é consumo de um item do estoque, semanticamente
        // equivalente a uma saída em Movimentacao. Por isso decrementamos quantidade_atual do
        // Alimento aqui também, mantendo a invariante de não permitir estoque negativo.
        double novaQuantidade = item.quantidadeAtual() - request.quantidade();
        if (novaQuantidade < 0) {
            throw new ConflictException("Quantidade em estoque insuficiente para esta alimentação");
        }

        Alimentacao alimentacao = new Alimentacao(
                null, request.quantidade(), request.dataHora(), request.idEquino(), request.idItemEstoque());
        int id = alimentacaoRepository.insert(alimentacao);
        itemEstoqueRepository.atualizarQuantidade(request.idItemEstoque(), novaQuantidade);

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

    private AlimentacaoRow buscarOuFalhar(int id) {
        return alimentacaoRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Alimentação não encontrada: " + id));
    }

    private AlimentacaoResponse toResponse(AlimentacaoRow row) {
        return new AlimentacaoResponse(
                row.idAlimentacao(), row.idEquino(), row.nomeEquino(), row.idItemEstoque(),
                row.nomeItemEstoque(), row.quantidade(), row.dataHora());
    }
}
