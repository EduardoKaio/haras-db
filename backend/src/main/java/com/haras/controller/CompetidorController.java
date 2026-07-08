package com.haras.controller;

import com.haras.dto.CompetidorRequest;
import com.haras.dto.CompetidorResponse;
import com.haras.service.CompetidorService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/competidores")
public class CompetidorController {

    private final CompetidorService competidorService;

    public CompetidorController(CompetidorService competidorService) {
        this.competidorService = competidorService;
    }

    @GetMapping
    public List<CompetidorResponse> listar(@RequestParam(required = false) String nome) {
        return competidorService.listar(nome);
    }

    @GetMapping("/{idPessoa}")
    public CompetidorResponse buscar(@PathVariable int idPessoa) {
        return competidorService.buscar(idPessoa);
    }

    @PostMapping
    public ResponseEntity<CompetidorResponse> criar(@Valid @RequestBody CompetidorRequest request) {
        return ResponseEntity.status(201).body(competidorService.criar(request));
    }

    @DeleteMapping("/{idPessoa}")
    public ResponseEntity<Void> excluir(@PathVariable int idPessoa) {
        competidorService.excluir(idPessoa);
        return ResponseEntity.noContent().build();
    }
}
