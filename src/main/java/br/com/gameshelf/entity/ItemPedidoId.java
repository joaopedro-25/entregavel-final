package br.com.gameshelf.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class ItemPedidoId implements Serializable {
    @Column(name = "id_pedido")
    private Long pedidoId;
    @Column(name = "id_jogo")
    private Long jogoId;

    public ItemPedidoId() { }
    public ItemPedidoId(Long pedidoId, Long jogoId) { this.pedidoId = pedidoId; this.jogoId = jogoId; }
    public Long getPedidoId() { return pedidoId; }
    public Long getJogoId() { return jogoId; }
    @Override public boolean equals(Object o) { if (this == o) return true; if (!(o instanceof ItemPedidoId that)) return false; return Objects.equals(pedidoId, that.pedidoId) && Objects.equals(jogoId, that.jogoId); }
    @Override public int hashCode() { return Objects.hash(pedidoId, jogoId); }
}
