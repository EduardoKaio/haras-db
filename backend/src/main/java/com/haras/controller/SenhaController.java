package com.haras.controller;

import com.haras.dto.SenhaRequest;
import com.haras.dto.SenhaResponse;
import com.haras.service.SenhaService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/senhas")
public class SenhaController {

    private final SenhaService senhaService;

    public SenhaController(SenhaService senhaService) {
        this.senhaService = senhaService;
    }

    @GetMapping
    public List<SenhaResponse> listar() {
        return senhaService.listar();
    }

    @GetMapping("/{id}")
    public SenhaResponse buscar(@PathVariable int id) {
        return senhaService.buscar(id);
    }

    @PostMapping
    public ResponseEntity<SenhaResponse> criar(@Valid @RequestBody SenhaRequest request) {
        return ResponseEntity.status(201).body(senhaService.criar(request));
    }

    @PutMapping("/{id}")
    public SenhaResponse atualizar(@PathVariable int id, @Valid @RequestBody SenhaRequest request) {
        return senhaService.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable int id) {
        senhaService.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
