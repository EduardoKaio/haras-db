package com.haras.controller;

import com.haras.dto.CompeticaoRequest;
import com.haras.dto.CompeticaoResponse;
import com.haras.service.CompeticaoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/competicoes")
public class CompeticaoController {

    private final CompeticaoService competicaoService;

    public CompeticaoController(CompeticaoService competicaoService) {
        this.competicaoService = competicaoService;
    }

    @GetMapping
    public List<CompeticaoResponse> listar(@RequestParam(required = false) String nome) {
        return competicaoService.listar(nome);
    }

    @GetMapping("/{id}")
    public CompeticaoResponse buscar(@PathVariable int id) {
        return competicaoService.buscar(id);
    }

    @PostMapping
    public ResponseEntity<CompeticaoResponse> criar(@Valid @RequestBody CompeticaoRequest request) {
        return ResponseEntity.status(201).body(competicaoService.criar(request));
    }

    @PutMapping("/{id}")
    public CompeticaoResponse atualizar(@PathVariable int id, @Valid @RequestBody CompeticaoRequest request) {
        return competicaoService.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable int id) {
        competicaoService.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
