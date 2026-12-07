package br.com.gameshelf.web;

import br.com.gameshelf.dto.JogoRequest;
import br.com.gameshelf.entity.Categoria;
import br.com.gameshelf.entity.Jogo;
import br.com.gameshelf.repository.CategoriaRepository;
import br.com.gameshelf.repository.JogoRepository;
import br.com.gameshelf.service.ApiErrors;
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
    private final JogoRepository jogos;
    private final CategoriaRepository categorias;
    public JogoController(JogoRepository jogos, CategoriaRepository categorias) { this.jogos = jogos; this.categorias = categorias; }

    @GetMapping @Operation(summary = "Listar jogos ativos", description = "Pode filtrar pelo ID da categoria.")
    public List<Jogo> listar(@RequestParam(required = false) Long categoriaId) {
        return categoriaId == null ? jogos.findByAtivoTrue() : jogos.findByCategoriaIdAndAtivoTrue(categoriaId);
    }

    @GetMapping("/{id}") @Operation(summary = "Buscar jogo por ID")
    public Jogo buscar(@PathVariable Long id) { return jogos.findById(id).orElseThrow(() -> ApiErrors.notFound("Jogo", id)); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED) @Operation(summary = "Cadastrar jogo")
    public Jogo criar(@RequestBody @Valid JogoRequest request) {
        Categoria categoria = categorias.findById(request.categoriaId()).orElseThrow(() -> ApiErrors.notFound("Categoria", request.categoriaId()));
        Jogo jogo = new Jogo(); jogo.setCategoria(categoria); jogo.setTitulo(request.titulo()); jogo.setPreco(request.preco());
        return jogos.save(jogo);
    }
}
