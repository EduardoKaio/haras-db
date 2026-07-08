package com.haras.service;

import com.haras.dto.TreinoRequest;
import com.haras.dto.TreinoResponse;
import com.haras.exception.NotFoundException;
import com.haras.exception.ValidationException;
import com.haras.model.Treino;
import com.haras.repository.EquinoRepository;
import com.haras.repository.TreinadorRepository;
import com.haras.repository.TreinoRepository;
import com.haras.repository.TreinoRepository.TreinoRow;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class TreinoService {

    private final TreinoRepository treinoRepository;
    private final TreinadorRepository treinadorRepository;
    private final EquinoRepository equinoRepository;

    public TreinoService(TreinoRepository treinoRepository, TreinadorRepository treinadorRepository,
            EquinoRepository equinoRepository) {
        this.treinoRepository = treinoRepository;
        this.treinadorRepository = treinadorRepository;
        this.equinoRepository = equinoRepository;
    }

    public List<TreinoResponse> listar(String busca, String status) {
        if ((busca == null || busca.isBlank()) && (status == null || status.isBlank())) {
            return treinoRepository.findAll().stream().map(this::toResponse).toList();
        }
        return treinoRepository.findAllFiltered(busca, status).stream().map(this::toResponse).toList();
    }

    public TreinoResponse buscar(int id) {
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public TreinoResponse criar(TreinoRequest request) {
        validar(request);
        int id = treinoRepository.insert(toModel(null, request));
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public TreinoResponse atualizar(int id, TreinoRequest request) {
        buscarOuFalhar(id);
        validar(request);
        treinoRepository.update(id, toModel(id, request));
        return toResponse(buscarOuFalhar(id));
    }

    @Transactional
    public void excluir(int id) {
        buscarOuFalhar(id);
        treinoRepository.delete(id);
    }

    private void validar(TreinoRequest request) {
        if (!treinadorRepository.existsById(request.idPessoa())) {
            throw new NotFoundException("Treinador não encontrado: " + request.idPessoa());
        }
        if (equinoRepository.findById(request.idEquino()).isEmpty()) {
            throw new NotFoundException("Equino não encontrado: " + request.idEquino());
        }
        // Data de fim não pode ser anterior ao início (RNF07: validar datas
        // impossíveis).
        if (request.dataHoraFim() != null && request.dataHoraFim().isBefore(request.dataHoraInicio())) {
            throw new ValidationException(
                    Map.of("dataHoraFim", "A data/hora de fim não pode ser anterior à de início"));
        }
    }

    private Treino toModel(Integer id, TreinoRequest request) {
        String observacoes = request.observacoes() == null || request.observacoes().isBlank()
                ? null
                : request.observacoes().trim();
        return new Treino(id, request.status(), observacoes, request.dataHoraInicio(), request.dataHoraFim(),
                request.desempenho(), request.idEquino(), request.idPessoa());
    }

    private TreinoRow buscarOuFalhar(int id) {
        return treinoRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Treino não encontrado: " + id));
    }

    private TreinoResponse toResponse(TreinoRow row) {
        return new TreinoResponse(
                row.idTreino(), row.idPessoa(), row.nomeTreinador(), row.idEquino(), row.nomeEquino(),
                row.status(), row.observacoes(), row.dataHoraInicio(), row.dataHoraFim(), row.desempenho());
    }
}
