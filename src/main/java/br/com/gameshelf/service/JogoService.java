package br.com.gameshelf.service;

import br.com.gameshelf.dto.JogoRequest;
import br.com.gameshelf.entity.Categoria;
import br.com.gameshelf.entity.Jogo;
import br.com.gameshelf.repository.CategoriaRepository;
import br.com.gameshelf.repository.JogoRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class JogoService {
    private final JogoRepository jogos;
    private final CategoriaRepository categorias;

    public JogoService(JogoRepository jogos, CategoriaRepository categorias) {
        this.jogos = jogos;
        this.categorias = categorias;
    }

    public List<Jogo> listar(Long categoriaId) {
        return categoriaId == null ? jogos.findByAtivoTrue() : jogos.findByCategoriaIdAndAtivoTrue(categoriaId);
    }

    public Jogo buscar(Long id) {
        return jogos.findById(id).filter(Jogo::isAtivo).orElseThrow(() -> ApiErrors.notFound("Jogo", id));
    }

    @Transactional
    public Jogo salvar(Long id, JogoRequest request) {
        Categoria categoria = categorias.findById(request.categoriaId())
            .orElseThrow(() -> ApiErrors.notFound("Categoria", request.categoriaId()));
        Jogo jogo = id == null ? new Jogo() : buscar(id);
        jogo.setCategoria(categoria);
        jogo.setTitulo(request.titulo());
        jogo.setPreco(request.preco());
        return jogos.save(jogo);
    }

    @Transactional
    public void desativar(Long id) {
        Jogo jogo = buscar(id);
        jogo.setAtivo(false);
    }
}
