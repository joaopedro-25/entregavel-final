package br.com.gameshelf.repository;
import br.com.gameshelf.entity.Jogo;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
public interface JogoRepository extends JpaRepository<Jogo, Long> {
    List<Jogo> findByAtivoTrue();
    List<Jogo> findByCategoriaIdAndAtivoTrue(Long categoriaId);
}
