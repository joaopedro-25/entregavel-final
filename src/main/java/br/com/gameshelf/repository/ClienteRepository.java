package br.com.gameshelf.repository;
import br.com.gameshelf.entity.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ClienteRepository extends JpaRepository<Cliente, Long> { }
