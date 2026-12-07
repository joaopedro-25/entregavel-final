package br.com.gameshelf.dto;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
public record JogoRequest(@NotNull Long categoriaId, @NotBlank String titulo, @NotNull @DecimalMin("0.00") BigDecimal preco) { }
