package br.com.gameshelf.controllers;

import br.com.gameshelf.dto.PedidoRequest;
import br.com.gameshelf.entity.*;
import br.com.gameshelf.repository.ClienteRepository;
import br.com.gameshelf.repository.JogoRepository;
import br.com.gameshelf.repository.PedidoRepository;
import br.com.gameshelf.service.ApiErrors;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pedidos")
@Tag(name = "Pedidos")
public class PedidoController {
    private final PedidoRepository pedidos;
    private final ClienteRepository clientes;
    private final JogoRepository jogos;
    public PedidoController(PedidoRepository pedidos, ClienteRepository clientes, JogoRepository jogos) {
        this.pedidos = pedidos; this.clientes = clientes; this.jogos = jogos;
    }

    @GetMapping @Operation(summary = "Listar pedidos")
    public List<Pedido> listar() { return pedidos.findAll(); }

    @GetMapping("/{id}") @Operation(summary = "Buscar pedido por ID")
    public Pedido buscar(@PathVariable Long id) { return pedidos.findById(id).orElseThrow(() -> ApiErrors.notFound("Pedido", id)); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED) @Transactional
    @Operation(summary = "Criar pedido", description = "Registra pedido e itens em uma transação. O preço atual é copiado para o histórico do item.")
    public Pedido criar(@RequestBody @Valid PedidoRequest request) {
        Cliente cliente = clientes.findById(request.clienteId()).orElseThrow(() -> ApiErrors.notFound("Cliente", request.clienteId()));
        Pedido pedido = new Pedido(); pedido.setCliente(cliente);
        for (var entrada : request.itens()) {
            Jogo jogo = jogos.findById(entrada.jogoId()).orElseThrow(() -> ApiErrors.notFound("Jogo", entrada.jogoId()));
            if (!jogo.isAtivo()) throw new org.springframework.web.server.ResponseStatusException(HttpStatus.BAD_REQUEST, "O jogo está indisponível: " + jogo.getId());
            pedido.adicionarItem(new ItemPedido(jogo, entrada.quantidade(), jogo.getPreco()));
        }
        return pedidos.save(pedido);
    }
}
