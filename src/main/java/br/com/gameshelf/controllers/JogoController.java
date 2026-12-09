package br.com.gameshelf.controllers;

import br.com.gameshelf.dto.JogoRequest;
import br.com.gameshelf.entity.Jogo;
import br.com.gameshelf.service.JogoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/jogos")
@Tag(name = "Jogos")
public class JogoController {
    private final JogoService service;
    public JogoController(JogoService service) { this.service = service; }

    @GetMapping @Operation(summary = "Listar jogos ativos", description = "Pode filtrar pelo ID da categoria.")
    public List<Jogo> listar(@RequestParam(required = false) Long categoriaId) {
        return service.listar(categoriaId);
    }

    @GetMapping("/{id}") @Operation(summary = "Buscar jogo por ID")
    public Jogo buscar(@PathVariable Long id) { return service.buscar(id); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED) @Operation(summary = "Cadastrar jogo")
    public Jogo criar(@RequestBody @Valid JogoRequest request) { return service.salvar(null, request); }

    @PutMapping("/{id}") @Operation(summary = "Atualizar jogo")
    public Jogo atualizar(@PathVariable Long id, @RequestBody @Valid JogoRequest request) { return service.salvar(id, request); }

    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Operation(summary = "Desativar jogo")
    public void desativar(@PathVariable Long id) { service.desativar(id); }
}
