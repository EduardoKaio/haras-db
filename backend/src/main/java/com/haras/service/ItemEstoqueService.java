package com.haras.service;

import com.haras.dto.ItemEstoqueRequest;
import com.haras.dto.ItemEstoqueResponse;
import com.haras.exception.NotFoundException;
import com.haras.exception.ValidationException;
import com.haras.model.ItemEstoque;
import com.haras.repository.AlimentoRepository;
import com.haras.repository.ItemEstoqueRepository;
import com.haras.repository.ItemEstoqueRepository.ItemEstoqueRow;
import com.haras.repository.MedicamentoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class ItemEstoqueService {

    private final ItemEstoqueRepository itemEstoqueRepository;
    private final MedicamentoRepository medicamentoRepository;
    private final AlimentoRepository alimentoRepository;

    public ItemEstoqueService(ItemEstoqueRepository itemEstoqueRepository,
                               MedicamentoRepository medicamentoRepository,
                               AlimentoRepository alimentoRepository) {
        this.itemEstoqueRepository = itemEstoqueRepository;
        this.medicamentoRepository = medicamentoRepository;
        this.alimentoRepository = alimentoRepository;
    }

    public List<ItemEstoqueResponse> listar(String busca) {
        return itemEstoqueRepository.findAllFiltered(busca).stream().map(this::toResponse).toList();
    }

    public ItemEstoqueResponse buscar(int id) {
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public ItemEstoqueResponse criar(ItemEstoqueRequest request) {
        ItemEstoque item = new ItemEstoque(
                null, request.nome(), request.unidadeMedida(), request.dataValidade(), request.quantidadeAtual(), request.conteudo());
        int id = itemEstoqueRepository.insert(item);
        // Todo ItemEstoque precisa especializar em Medicamento OU Alimento (insert na tabela filha).
        switch (request.tipo()) {
            case "MEDICAMENTO" -> medicamentoRepository.insert(id);
            case "ALIMENTO" -> alimentoRepository.insert(id);
            default -> throw new ValidationException(Map.of("tipo", "Tipo deve ser MEDICAMENTO ou ALIMENTO"));
        }
        return toResponse(buscarOuFalhar(id));
    }

    public ItemEstoqueResponse atualizar(int id, ItemEstoqueRequest request) {
        buscarOuFalhar(id);
        // tipo e quantidadeAtual do request são ignorados aqui: o subtipo (Medicamento/Alimento) é
        // imutável após o cadastro e quantidade_atual só é alterada por Movimentacao/Alimentacao.
        ItemEstoque item = new ItemEstoque(
                id
                , request.nome()
                , request.unidadeMedida()
                , request.dataValidade()
                , request.quantidadeAtual()
                , request.conteudo());
        itemEstoqueRepository.update(id, item);
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public void excluir(int id) {
        ItemEstoqueRow row = buscarOuFalhar(id);
        // Remove a especialização antes do item base (FKs são ON DELETE NO ACTION).
        if ("MEDICAMENTO".equals(row.tipo())) {
            medicamentoRepository.delete(id);
        } else if ("ALIMENTO".equals(row.tipo())) {
            alimentoRepository.delete(id);
        }
        itemEstoqueRepository.delete(id);
    }

    private ItemEstoqueRow buscarOuFalhar(int id) {
        return itemEstoqueRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Item de estoque não encontrado: " + id));
    }

    private ItemEstoqueResponse toResponse(ItemEstoqueRow row) {
        return new ItemEstoqueResponse(
                row.idItemEstoque(), row.nome(), row.unidadeMedida(), row.dataValidade(),
                row.quantidadeAtual(), row.tipo(), row.conteudo());
    }
}
