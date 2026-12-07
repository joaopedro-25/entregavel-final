package br.com.gameshelf.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "item_pedido")
public class ItemPedido {
    @EmbeddedId
    private ItemPedidoId id = new ItemPedidoId();
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @MapsId("pedidoId")
    @JoinColumn(name = "id_pedido", nullable = false)
    @JsonBackReference
    private Pedido pedido;
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @MapsId("jogoId")
    @JoinColumn(name = "id_jogo", nullable = false)
    private Jogo jogo;
    @Column(nullable = false)
    private int quantidade;
    @Column(name = "preco_unitario", nullable = false, precision = 10, scale = 2)
    private BigDecimal precoUnitario;

    public ItemPedido() { }
    public ItemPedido(Jogo jogo, int quantidade, BigDecimal precoUnitario) { this.jogo = jogo; this.quantidade = quantidade; this.precoUnitario = precoUnitario; }
    public ItemPedidoId getId() { return id; }
    public Pedido getPedido() { return pedido; }
    public void setPedido(Pedido pedido) { this.pedido = pedido; }
    public Jogo getJogo() { return jogo; }
    public int getQuantidade() { return quantidade; }
    public BigDecimal getPrecoUnitario() { return precoUnitario; }
}
