package br.com.gameshelf.controllers;

import br.com.gameshelf.dto.ClienteRequest;
import br.com.gameshelf.entity.Cliente;
import br.com.gameshelf.repository.ClienteRepository;
import br.com.gameshelf.service.ApiErrors;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/clientes")
@Tag(name = "Clientes")
public class ClienteController {
    private final ClienteRepository repository;
    public ClienteController(ClienteRepository repository) { this.repository = repository; }

    @GetMapping @Operation(summary = "Listar clientes")
    public List<Cliente> listar() { return repository.findAll(); }

    @GetMapping("/{id}") @Operation(summary = "Buscar cliente por ID")
    public Cliente buscar(@PathVariable Long id) { return repository.findById(id).orElseThrow(() -> ApiErrors.notFound("Cliente", id)); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED) @Operation(summary = "Cadastrar cliente")
    public Cliente criar(@RequestBody @Valid ClienteRequest request) {
        Cliente cliente = new Cliente(); cliente.setNome(request.nome()); cliente.setEmail(request.email());
        return repository.save(cliente);
    }
}
