package com.haras.service;

import com.haras.dto.SenhaRequest;
import com.haras.dto.SenhaResponse;
import com.haras.exception.NotFoundException;
import com.haras.model.Senha;
import com.haras.repository.CategoriaRepository;
import com.haras.repository.CompeticaoRepository;
import com.haras.repository.CompetidorRepository;
import com.haras.repository.EquinoRepository;
import com.haras.repository.SenhaRepository;
import com.haras.repository.SenhaRepository.SenhaRow;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SenhaService {

    private final SenhaRepository senhaRepository;
    private final CompetidorRepository competidorRepository;
    private final CompeticaoRepository competicaoRepository;
    private final CategoriaRepository categoriaRepository;
    private final EquinoRepository equinoRepository;

    public SenhaService(SenhaRepository senhaRepository, CompetidorRepository competidorRepository,
                        CompeticaoRepository competicaoRepository, CategoriaRepository categoriaRepository,
                        EquinoRepository equinoRepository) {
        this.senhaRepository = senhaRepository;
        this.competidorRepository = competidorRepository;
        this.competicaoRepository = competicaoRepository;
        this.categoriaRepository = categoriaRepository;
        this.equinoRepository = equinoRepository;
    }

    public List<SenhaResponse> listar() {
        return senhaRepository.findAll().stream().map(this::toResponse).toList();
    }

    public SenhaResponse buscar(int id) {
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public SenhaResponse criar(SenhaRequest request) {
        validarFks(request);
        int id = senhaRepository.insert(toModel(null, request));
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public SenhaResponse atualizar(int id, SenhaRequest request) {
        buscarOuFalhar(id);
        validarFks(request);
        senhaRepository.update(id, toModel(id, request));
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public void excluir(int id) {
        buscarOuFalhar(id);
        senhaRepository.delete(id);
    }

    private void validarFks(SenhaRequest request) {
        if (!competidorRepository.existsById(request.idPessoa())) {
            throw new NotFoundException("Competidor não encontrado: " + request.idPessoa());
        }
        if (competicaoRepository.findById(request.idCompeticao()).isEmpty()) {
            throw new NotFoundException("Competição não encontrada: " + request.idCompeticao());
        }
        if (categoriaRepository.findById(request.idCategoria()).isEmpty()) {
            throw new NotFoundException("Categoria não encontrada: " + request.idCategoria());
        }
        if (equinoRepository.findById(request.idEquino()).isEmpty()) {
            throw new NotFoundException("Equino não encontrado: " + request.idEquino());
        }
    }

    private Senha toModel(Integer id, SenhaRequest request) {
        return new Senha(id, request.valor(), request.numero(),
                request.idPessoa(), request.idCompeticao(), request.idCategoria(), request.idEquino());
    }

    private SenhaRow buscarOuFalhar(int id) {
        return senhaRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Senha não encontrada: " + id));
    }

    private SenhaResponse toResponse(SenhaRow row) {
        return new SenhaResponse(
                row.idSenha(), row.valor(), row.numero(),
                row.idPessoa(), row.nomeCompetidor(),
                row.idCompeticao(), row.nomeCompeticao(),
                row.idCategoria(), row.nomeCategoria(),
                row.idEquino(), row.nomeEquino());
    }
}
