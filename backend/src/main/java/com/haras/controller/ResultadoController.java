package com.haras.controller;

import com.haras.dto.ResultadoRequest;
import com.haras.dto.ResultadoResponse;
import com.haras.service.ResultadoService;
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
@RequestMapping("/api/resultados")
public class ResultadoController {

    private final ResultadoService resultadoService;

    public ResultadoController(ResultadoService resultadoService) {
        this.resultadoService = resultadoService;
    }

    @GetMapping
    public List<ResultadoResponse> listar() {
        return resultadoService.listar();
    }

    @GetMapping("/{id}")
    public ResultadoResponse buscar(@PathVariable int id) {
        return resultadoService.buscar(id);
    }

    @PostMapping
    public ResponseEntity<ResultadoResponse> criar(@Valid @RequestBody ResultadoRequest request) {
        return ResponseEntity.status(201).body(resultadoService.criar(request));
    }

    @PutMapping("/{id}")
    public ResultadoResponse atualizar(@PathVariable int id, @Valid @RequestBody ResultadoRequest request) {
        return resultadoService.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable int id) {
        resultadoService.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
