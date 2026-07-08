package com.haras.controller;

import com.haras.dto.AlimentacaoRequest;
import com.haras.dto.AlimentacaoResponse;
import com.haras.service.AlimentacaoService;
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
@RequestMapping("/api/alimentacoes")
public class AlimentacaoController {

    private final AlimentacaoService alimentacaoService;

    public AlimentacaoController(AlimentacaoService alimentacaoService) {
        this.alimentacaoService = alimentacaoService;
    }

    @GetMapping
    public List<AlimentacaoResponse> listar(@RequestParam(required = false) String busca) {
        return alimentacaoService.listar(busca);
    }

    @GetMapping("/{id}")
    public AlimentacaoResponse buscar(@PathVariable int id) {
        return alimentacaoService.buscar(id);
    }

    @PostMapping
    public ResponseEntity<AlimentacaoResponse> criar(@Valid @RequestBody AlimentacaoRequest request) {
        return ResponseEntity.status(201).body(alimentacaoService.criar(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable int id) {
        alimentacaoService.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
