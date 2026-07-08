package com.haras.service;

import com.haras.dto.CompeticaoRequest;
import com.haras.dto.CompeticaoResponse;
import com.haras.exception.NotFoundException;
import com.haras.exception.ValidationException;
import com.haras.model.Competicao;
import com.haras.repository.CompeticaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class CompeticaoService {

    private final CompeticaoRepository competicaoRepository;

    public CompeticaoService(CompeticaoRepository competicaoRepository) {
        this.competicaoRepository = competicaoRepository;
    }

    public List<CompeticaoResponse> listar(String busca) {
        return competicaoRepository.findAllFiltered(busca).stream().map(this::toResponse).toList();
    }

    public CompeticaoResponse buscar(int id) {
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public CompeticaoResponse criar(CompeticaoRequest request) {
        validar(request);
        Competicao competicao = toModel(null, request);
        int id = competicaoRepository.insert(competicao);
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public CompeticaoResponse atualizar(int id, CompeticaoRequest request) {
        buscarOuFalhar(id);
        validar(request);
        competicaoRepository.update(id, toModel(id, request));
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public void excluir(int id) {
        buscarOuFalhar(id);
        competicaoRepository.delete(id);
    }

    private void validar(CompeticaoRequest request) {
        if (request.dataFim() != null && request.dataFim().isBefore(request.dataInicio())) {
            throw new ValidationException(Map.of("dataFim", "A data de fim não pode ser anterior à de início"));
        }
    }

    private Competicao buscarOuFalhar(int id) {
        return competicaoRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Competição não encontrada: " + id));
    }

    private Competicao toModel(Integer id, CompeticaoRequest request) {
        return new Competicao(id, request.nome().trim(), request.dataInicio(),
                request.cidade().trim(), request.uf().trim().toUpperCase(), request.dataFim());
    }

    private CompeticaoResponse toResponse(Competicao c) {
        return new CompeticaoResponse(c.idCompeticao(), c.nome(), c.dataInicio(), c.cidade(), c.uf(), c.dataFim());
    }
}
