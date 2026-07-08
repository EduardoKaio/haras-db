package com.haras.service;

import com.haras.dto.CompetidorRequest;
import com.haras.dto.CompetidorResponse;
import com.haras.exception.ConflictException;
import com.haras.exception.NotFoundException;
import com.haras.repository.ColaboradorRepository;
import com.haras.repository.CompetidorRepository;
import com.haras.repository.CompetidorRepository.CompetidorComPessoa;
import com.haras.repository.CompetidorTreinadorRepository;
import com.haras.repository.TreinadorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CompetidorService {

    private final CompetidorRepository competidorRepository;
    private final TreinadorRepository treinadorRepository;
    private final CompetidorTreinadorRepository competidorTreinadorRepository;
    private final ColaboradorRepository colaboradorRepository;

    public CompetidorService(CompetidorRepository competidorRepository,
                             TreinadorRepository treinadorRepository,
                             CompetidorTreinadorRepository competidorTreinadorRepository,
                             ColaboradorRepository colaboradorRepository) {
        this.competidorRepository = competidorRepository;
        this.treinadorRepository = treinadorRepository;
        this.competidorTreinadorRepository = competidorTreinadorRepository;
        this.colaboradorRepository = colaboradorRepository;
    }

    public List<CompetidorResponse> listar(String busca) {
        return competidorRepository.findAllFiltered(busca).stream().map(this::toResponse).toList();
    }

    public CompetidorResponse buscar(int idPessoa) {
        return toResponse(buscarOuFalhar(idPessoa));
    }

    @Transactional
    public CompetidorResponse criar(CompetidorRequest request) {
        int idPessoa = request.idPessoa();
        // Competidor especializa Competidor_Treinador, que especializa Colaborador.
        if (!colaboradorRepository.existsById(idPessoa)) {
            throw new NotFoundException("Colaborador não encontrado: " + idPessoa
                    + " (cadastre a pessoa como colaborador antes de torná-la competidora)");
        }
        if (competidorRepository.existsById(idPessoa)) {
            throw new ConflictException("Esta pessoa já é competidora");
        }
        // A base Competidor_Treinador é criada sob demanda (compartilhada com o papel Treinador).
        if (!competidorTreinadorRepository.existsById(idPessoa)) {
            competidorTreinadorRepository.insert(idPessoa);
        }
        competidorRepository.insert(idPessoa);
        return toResponse(buscarOuFalhar(idPessoa));
    }

    @Transactional
    public void excluir(int idPessoa) {
        buscarOuFalhar(idPessoa);
        competidorRepository.delete(idPessoa);
        // Remove a base só se a pessoa também não for treinadora (papéis compartilham a mesma base).
        if (!treinadorRepository.existsById(idPessoa)) {
            competidorTreinadorRepository.delete(idPessoa);
        }
    }

    private CompetidorComPessoa buscarOuFalhar(int idPessoa) {
        return competidorRepository.findById(idPessoa)
                .orElseThrow(() -> new NotFoundException("Competidor não encontrado: " + idPessoa));
    }

    private CompetidorResponse toResponse(CompetidorComPessoa competidor) {
        return new CompetidorResponse(competidor.idPessoa(), competidor.nomePessoa(), competidor.emailPessoa());
    }
}
