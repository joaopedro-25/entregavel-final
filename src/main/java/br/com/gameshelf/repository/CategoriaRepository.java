package br.com.gameshelf.repository;
import br.com.gameshelf.entity.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;
public interface CategoriaRepository extends JpaRepository<Categoria, Long> { }
