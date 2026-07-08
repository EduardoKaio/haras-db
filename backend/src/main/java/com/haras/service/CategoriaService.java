package com.haras.service;

import com.haras.dto.CategoriaRequest;
import com.haras.dto.CategoriaResponse;
import com.haras.exception.NotFoundException;
import com.haras.model.Categoria;
import com.haras.repository.CategoriaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    public CategoriaService(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    public List<CategoriaResponse> listar(String busca) {
        return categoriaRepository.findAllFiltered(busca).stream().map(this::toResponse).toList();
    }

    public CategoriaResponse buscar(int id) {
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public CategoriaResponse criar(CategoriaRequest request) {
        Categoria categoria = new Categoria(null, request.nome().trim());
        int id = categoriaRepository.insert(categoria);
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public CategoriaResponse atualizar(int id, CategoriaRequest request) {
        buscarOuFalhar(id);
        categoriaRepository.update(id, new Categoria(id, request.nome().trim()));
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public void excluir(int id) {
        buscarOuFalhar(id);
        categoriaRepository.delete(id);
    }

    private Categoria buscarOuFalhar(int id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Categoria não encontrada: " + id));
    }

    private CategoriaResponse toResponse(Categoria c) {
        return new CategoriaResponse(c.idCategoria(), c.nome());
    }
}
