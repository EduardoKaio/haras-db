package com.haras.controller;

import com.haras.dto.TreinoRequest;
import com.haras.dto.TreinoResponse;
import com.haras.service.TreinoService;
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

import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/api/treinos")
public class TreinoController {

    private final TreinoService treinoService;

    public TreinoController(TreinoService treinoService) {
        this.treinoService = treinoService;
    }

    @GetMapping
    public List<TreinoResponse> listar(
            @RequestParam(required = false) String busca,
            @RequestParam(required = false) String status) {
        return treinoService.listar(busca, status);
    }

    @GetMapping("/{id}")
    public TreinoResponse buscar(@PathVariable int id) {
        return treinoService.buscar(id);
    }

    @PostMapping
    public ResponseEntity<TreinoResponse> criar(@Valid @RequestBody TreinoRequest request) {
        return ResponseEntity.status(201).body(treinoService.criar(request));
    }

    @PutMapping("/{id}")
    public TreinoResponse atualizar(@PathVariable int id, @Valid @RequestBody TreinoRequest request) {
        return treinoService.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable int id) {
        treinoService.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
