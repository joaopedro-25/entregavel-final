package br.com.gameshelf.dto;
import jakarta.validation.constraints.NotBlank;
public record CategoriaRequest(@NotBlank String nome) { }
