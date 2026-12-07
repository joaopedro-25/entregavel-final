package br.com.gameshelf.dto;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
public record ItemPedidoRequest(@NotNull Long jogoId, @Positive int quantidade) { }
