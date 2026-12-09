package br.com.gameshelf.controllers;

import br.com.gameshelf.dto.CategoriaRequest;
import br.com.gameshelf.entity.Categoria;
import br.com.gameshelf.repository.CategoriaRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/categorias")
@Tag(name = "Categorias")
public class CategoriaController {
    private final CategoriaRepository repository;
    public CategoriaController(CategoriaRepository repository) { this.repository = repository; }

    @GetMapping @Operation(summary = "Listar categorias")
    public List<Categoria> listar() { return repository.findAll(); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED) @Operation(summary = "Cadastrar categoria")
    public Categoria criar(@RequestBody @Valid CategoriaRequest request) {
        Categoria categoria = new Categoria(); categoria.setNome(request.nome()); return repository.save(categoria);
    }
}
