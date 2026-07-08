package com.haras.service;

import com.haras.dto.TreinadorRequest;
import com.haras.dto.TreinadorResponse;
import com.haras.exception.ConflictException;
import com.haras.exception.NotFoundException;
import com.haras.repository.ColaboradorRepository;
import com.haras.repository.CompetidorRepository;
import com.haras.repository.CompetidorTreinadorRepository;
import com.haras.repository.TreinadorRepository;
import com.haras.repository.TreinadorRepository.TreinadorComPessoa;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TreinadorService {

    private final TreinadorRepository treinadorRepository;
    private final CompetidorRepository competidorRepository;
    private final CompetidorTreinadorRepository competidorTreinadorRepository;
    private final ColaboradorRepository colaboradorRepository;

    public TreinadorService(TreinadorRepository treinadorRepository,
                            CompetidorRepository competidorRepository,
                            CompetidorTreinadorRepository competidorTreinadorRepository,
                            ColaboradorRepository colaboradorRepository) {
        this.treinadorRepository = treinadorRepository;
        this.competidorRepository = competidorRepository;
        this.competidorTreinadorRepository = competidorTreinadorRepository;
        this.colaboradorRepository = colaboradorRepository;
    }

    public List<TreinadorResponse> listar(String busca) {
        return treinadorRepository.findAllFiltered(busca).stream().map(this::toResponse).toList();
    }

    public TreinadorResponse buscar(int idPessoa) {
        return toResponse(buscarOuFalhar(idPessoa));
    }

    @Transactional
    public TreinadorResponse criar(TreinadorRequest request) {
        int idPessoa = request.idPessoa();
        // Treinador especializa Competidor_Treinador, que especializa Colaborador.
        if (!colaboradorRepository.existsById(idPessoa)) {
            throw new NotFoundException("Colaborador não encontrado: " + idPessoa
                    + " (cadastre a pessoa como colaborador antes de torná-la treinadora)");
        }
        if (treinadorRepository.existsById(idPessoa)) {
            throw new ConflictException("Esta pessoa já é treinadora");
        }
        // A base Competidor_Treinador é criada sob demanda (compartilhada com o papel Competidor).
        if (!competidorTreinadorRepository.existsById(idPessoa)) {
            competidorTreinadorRepository.insert(idPessoa);
        }
        treinadorRepository.insert(idPessoa);
        return toResponse(buscarOuFalhar(idPessoa));
    }

    @Transactional
    public void excluir(int idPessoa) {
        buscarOuFalhar(idPessoa);
        treinadorRepository.delete(idPessoa);
        // Remove a base só se a pessoa também não for competidora (papéis compartilham a mesma base).
        if (!competidorRepository.existsById(idPessoa)) {
            competidorTreinadorRepository.delete(idPessoa);
        }
    }

    private TreinadorComPessoa buscarOuFalhar(int idPessoa) {
        return treinadorRepository.findById(idPessoa)
                .orElseThrow(() -> new NotFoundException("Treinador não encontrado: " + idPessoa));
    }

    private TreinadorResponse toResponse(TreinadorComPessoa treinador) {
        return new TreinadorResponse(treinador.idPessoa(), treinador.nomePessoa(), treinador.emailPessoa());
    }
}
