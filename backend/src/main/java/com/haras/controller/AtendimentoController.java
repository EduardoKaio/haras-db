package com.haras.controller;

import com.haras.dto.AtendimentoRequest;
import com.haras.dto.AtendimentoResponse;
import com.haras.dto.MedicamentoAplicadoRequest;
import com.haras.dto.MedicamentoAplicadoResponse;
import com.haras.dto.TratamentoRequest;
import com.haras.service.AtendimentoService;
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
@RequestMapping("/api/atendimentos")
public class AtendimentoController {

    private final AtendimentoService atendimentoService;

    public AtendimentoController(AtendimentoService atendimentoService) {
        this.atendimentoService = atendimentoService;
    }

    // ---- Atendimento ----

    @GetMapping
    public List<AtendimentoResponse> listar(
            @RequestParam(required = false) String busca,
            @RequestParam(required = false) Double valorMin,
            @RequestParam(required = false) Double valorMax) {
        return atendimentoService.listar(busca, valorMin, valorMax);
    }

    @GetMapping("/{id}")
    public AtendimentoResponse buscar(@PathVariable int id) {
        return atendimentoService.buscar(id);
    }

    @PostMapping
    public ResponseEntity<AtendimentoResponse> criar(@Valid @RequestBody AtendimentoRequest request) {
        return ResponseEntity.status(201).body(atendimentoService.criar(request));
    }

    @PutMapping("/{id}")
    public AtendimentoResponse atualizar(@PathVariable int id, @Valid @RequestBody AtendimentoRequest request) {
        return atendimentoService.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable int id) {
        atendimentoService.excluir(id);
        return ResponseEntity.noContent().build();
    }

    // ---- Tratamentos (texto livre) ----

    @GetMapping("/{id}/tratamentos")
    public List<String> listarTratamentos(@PathVariable int id) {
        return atendimentoService.listarTratamentos(id);
    }

    @PostMapping("/{id}/tratamentos")
    public ResponseEntity<Void> adicionarTratamento(@PathVariable int id,
            @Valid @RequestBody TratamentoRequest request) {
        atendimentoService.adicionarTratamento(id, request.tratamento());
        return ResponseEntity.status(201).build();
    }

    // texto vai por query param porque o tratamento é texto livre (não cabe bem num
    // path variable).
    @DeleteMapping("/{id}/tratamentos")
    public ResponseEntity<Void> removerTratamento(@PathVariable int id, @RequestParam String texto) {
        atendimentoService.removerTratamento(id, texto);
        return ResponseEntity.noContent().build();
    }

    // ---- Medicamentos aplicados ----

    @GetMapping("/{id}/medicamentos")
    public List<MedicamentoAplicadoResponse> listarMedicamentos(@PathVariable int id) {
        return atendimentoService.listarMedicamentos(id);
    }

    @PostMapping("/{id}/medicamentos")
    public ResponseEntity<Void> adicionarMedicamento(@PathVariable int id,
            @Valid @RequestBody MedicamentoAplicadoRequest request) {
        atendimentoService.adicionarMedicamento(id, request);
        return ResponseEntity.status(201).build();
    }

    @DeleteMapping("/{id}/medicamentos/{idItemEstoque}")
    public ResponseEntity<Void> removerMedicamento(@PathVariable int id, @PathVariable int idItemEstoque) {
        atendimentoService.removerMedicamento(id, idItemEstoque);
        return ResponseEntity.noContent().build();
    }
}
