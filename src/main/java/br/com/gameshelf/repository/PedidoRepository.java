package br.com.gameshelf.repository;
import br.com.gameshelf.entity.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
public interface PedidoRepository extends JpaRepository<Pedido, Long> { }
