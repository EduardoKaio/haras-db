package com.haras.service;

import com.haras.dto.ResultadoRequest;
import com.haras.dto.ResultadoResponse;
import com.haras.exception.NotFoundException;
import com.haras.model.Resultado;
import com.haras.repository.ResultadoRepository;
import com.haras.repository.ResultadoRepository.ResultadoRow;
import com.haras.repository.SenhaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ResultadoService {

    private final ResultadoRepository resultadoRepository;
    private final SenhaRepository senhaRepository;

    public ResultadoService(ResultadoRepository resultadoRepository, SenhaRepository senhaRepository) {
        this.resultadoRepository = resultadoRepository;
        this.senhaRepository = senhaRepository;
    }

    public List<ResultadoResponse> listar() {
        return resultadoRepository.findAll().stream().map(this::toResponse).toList();
    }

    public ResultadoResponse buscar(int id) {
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public ResultadoResponse criar(ResultadoRequest request) {
        validarFks(request);
        int id = resultadoRepository.insert(toModel(null, request));
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public ResultadoResponse atualizar(int id, ResultadoRequest request) {
        buscarOuFalhar(id);
        validarFks(request);
        resultadoRepository.update(id, toModel(id, request));
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public void excluir(int id) {
        buscarOuFalhar(id);
        resultadoRepository.delete(id);
    }

    private void validarFks(ResultadoRequest request) {
        if (senhaRepository.findById(request.idSenha()).isEmpty()) {
            throw new NotFoundException("Senha (inscrição) não encontrada: " + request.idSenha());
        }
    }

    private Resultado toModel(Integer id, ResultadoRequest request) {
        return new Resultado(id, request.valorPremiacao(), request.colocacao(), request.idSenha());
    }

    private ResultadoRow buscarOuFalhar(int id) {
        return resultadoRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Resultado não encontrado: " + id));
    }

    private ResultadoResponse toResponse(ResultadoRow row) {
        return new ResultadoResponse(
                row.idResultado(), row.valorPremiacao(), row.colocacao(), row.idSenha(),
                row.numero(), row.nomeCompetidor(), row.nomeCompeticao(),
                row.nomeCategoria(), row.nomeEquino());
    }
}
