package com.haras.controller;

import com.haras.dto.ItemEstoqueRequest;
import com.haras.dto.ItemEstoqueResponse;
import com.haras.service.ItemEstoqueService;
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
@RequestMapping("/api/itens-estoque")
public class ItemEstoqueController {

    private final ItemEstoqueService itemEstoqueService;

    public ItemEstoqueController(ItemEstoqueService itemEstoqueService) {
        this.itemEstoqueService = itemEstoqueService;
    }

    @GetMapping
    public List<ItemEstoqueResponse> listar(@RequestParam(required = false) String nome) {
        return itemEstoqueService.listar(nome);
    }

    @GetMapping("/{id}")
    public ItemEstoqueResponse buscar(@PathVariable int id) {
        return itemEstoqueService.buscar(id);
    }

    @PostMapping
    public ResponseEntity<ItemEstoqueResponse> criar(@Valid @RequestBody ItemEstoqueRequest request) {
        return ResponseEntity.status(201).body(itemEstoqueService.criar(request));
    }

    @PutMapping("/{id}")
    public ItemEstoqueResponse atualizar(@PathVariable int id, @Valid @RequestBody ItemEstoqueRequest request) {
        return itemEstoqueService.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable int id) {
        itemEstoqueService.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
