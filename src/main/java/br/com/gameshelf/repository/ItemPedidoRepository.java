package br.com.gameshelf.repository;
import br.com.gameshelf.entity.ItemPedido;
import br.com.gameshelf.entity.ItemPedidoId;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ItemPedidoRepository extends JpaRepository<ItemPedido, ItemPedidoId> { }
