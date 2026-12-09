package br.com.gameshelf.controllers;

import br.com.gameshelf.dto.CadastroRequest;
import br.com.gameshelf.dto.ContaResponse;
import br.com.gameshelf.dto.LoginRequest;
import br.com.gameshelf.service.ContaService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticação")
public class ContaController {
    private final ContaService service;
    public ContaController(ContaService service) { this.service = service; }

    @PostMapping("/cadastro") @ResponseStatus(HttpStatus.CREATED)
    public ContaResponse cadastrar(@RequestBody @Valid CadastroRequest request) { return service.cadastrar(request); }

    @PostMapping("/login")
    public ContaResponse entrar(@RequestBody @Valid LoginRequest request) { return service.entrar(request); }
}
