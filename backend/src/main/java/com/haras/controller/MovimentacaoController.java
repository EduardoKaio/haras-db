package com.haras.controller;

import com.haras.dto.MovimentacaoRequest;
import com.haras.dto.MovimentacaoResponse;
import com.haras.service.MovimentacaoService;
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
@RequestMapping("/api/movimentacoes")
public class MovimentacaoController {

    private final MovimentacaoService movimentacaoService;

    public MovimentacaoController(MovimentacaoService movimentacaoService) {
        this.movimentacaoService = movimentacaoService;
    }

    @GetMapping
    public List<MovimentacaoResponse> listar(@RequestParam(required = false) String busca) {
        return movimentacaoService.listar(busca);
    }

    @GetMapping("/{id}")
    public MovimentacaoResponse buscar(@PathVariable int id) {
        return movimentacaoService.buscar(id);
    }

    @PostMapping
    public ResponseEntity<MovimentacaoResponse> criar(@Valid @RequestBody MovimentacaoRequest request) {
        return ResponseEntity.status(201).body(movimentacaoService.criar(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable int id) {
        movimentacaoService.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
