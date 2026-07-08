package com.haras.controller;

import com.haras.dto.TreinadorRequest;
import com.haras.dto.TreinadorResponse;
import com.haras.service.TreinadorService;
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
@RequestMapping("/api/treinadores")
public class TreinadorController {

    private final TreinadorService treinadorService;

    public TreinadorController(TreinadorService treinadorService) {
        this.treinadorService = treinadorService;
    }

    @GetMapping
    public List<TreinadorResponse> listar(@RequestParam(required = false) String nome) {
        return treinadorService.listar(nome);
    }

    @GetMapping("/{idPessoa}")
    public TreinadorResponse buscar(@PathVariable int idPessoa) {
        return treinadorService.buscar(idPessoa);
    }

    @PostMapping
    public ResponseEntity<TreinadorResponse> criar(@Valid @RequestBody TreinadorRequest request) {
        return ResponseEntity.status(201).body(treinadorService.criar(request));
    }

    @DeleteMapping("/{idPessoa}")
    public ResponseEntity<Void> excluir(@PathVariable int idPessoa) {
        treinadorService.excluir(idPessoa);
        return ResponseEntity.noContent().build();
    }
}
