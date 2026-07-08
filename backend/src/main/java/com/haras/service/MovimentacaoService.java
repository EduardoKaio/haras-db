package com.haras.service;

import com.haras.dto.MovimentacaoRequest;
import com.haras.dto.MovimentacaoResponse;
import com.haras.exception.ConflictException;
import com.haras.exception.NotFoundException;
import com.haras.model.Movimentacao;
import com.haras.repository.ItemEstoqueRepository;
import com.haras.repository.ItemEstoqueRepository.ItemEstoqueRow;
import com.haras.repository.MovimentacaoRepository;
import com.haras.repository.MovimentacaoRepository.MovimentacaoRow;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MovimentacaoService {

    private final MovimentacaoRepository movimentacaoRepository;
    private final ItemEstoqueRepository itemEstoqueRepository;

    public MovimentacaoService(MovimentacaoRepository movimentacaoRepository,
            ItemEstoqueRepository itemEstoqueRepository) {
        this.movimentacaoRepository = movimentacaoRepository;
        this.itemEstoqueRepository = itemEstoqueRepository;
    }

    public List<MovimentacaoResponse> listar(String busca) {
        if (busca == null || busca.isBlank()) {
            return movimentacaoRepository.findAll().stream().map(this::toResponse).toList();
        }
        return movimentacaoRepository.findAllFiltered(busca).stream().map(this::toResponse).toList();
    }

    public MovimentacaoResponse buscar(int id) {
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public MovimentacaoResponse criar(MovimentacaoRequest request) {
        ItemEstoqueRow item = itemEstoqueRepository.findById(request.idItemEstoque())
                .orElseThrow(() -> new NotFoundException(
                        "Item de estoque não encontrado: " + request.idItemEstoque()));

        double novaQuantidade = calcularNovaQuantidade(
                item.quantidadeAtual(), request.tipoMovimento(), request.quantidadeMovimentada());

        Movimentacao movimentacao = new Movimentacao(
                null, request.valorUnitario(), request.quantidadeMovimentada(), request.dataHora(),
                request.tipoMovimento(), request.motivoMovimento(), request.idItemEstoque());
        int id = movimentacaoRepository.insert(movimentacao);
        itemEstoqueRepository.atualizarQuantidade(request.idItemEstoque(), novaQuantidade);

        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public void excluir(int id) {
        MovimentacaoRow row = buscarOuFalhar(id);
        // Estorna o efeito da movimentação no estoque antes de excluí-la.
        ItemEstoqueRow item = itemEstoqueRepository.findById(row.idItemEstoque())
                .orElseThrow(() -> new NotFoundException("Item de estoque não encontrado: " + row.idItemEstoque()));
        String tipoInverso = "ENTRADA".equals(row.tipoMovimento()) ? "SAIDA" : "ENTRADA";
        double quantidadeEstornada = calcularNovaQuantidade(
                item.quantidadeAtual(), tipoInverso, row.quantidadeMovimentada());
        itemEstoqueRepository.atualizarQuantidade(row.idItemEstoque(), quantidadeEstornada);
        movimentacaoRepository.delete(id);
    }

    private double calcularNovaQuantidade(double quantidadeAtual, String tipoMovimento, double quantidadeMovimentada) {
        double novaQuantidade = "ENTRADA".equals(tipoMovimento)
                ? quantidadeAtual + quantidadeMovimentada
                : quantidadeAtual - quantidadeMovimentada;
        if (novaQuantidade < 0) {
            throw new ConflictException("Quantidade em estoque insuficiente para esta saída");
        }
        return novaQuantidade;
    }

    private MovimentacaoRow buscarOuFalhar(int id) {
        return movimentacaoRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Movimentação não encontrada: " + id));
    }

    private MovimentacaoResponse toResponse(MovimentacaoRow row) {
        return new MovimentacaoResponse(
                row.idMovimentacao(), row.idItemEstoque(), row.nomeItemEstoque(), row.valorUnitario(),
                row.quantidadeMovimentada(), row.dataHora(), row.tipoMovimento(), row.motivoMovimento());
    }
}
