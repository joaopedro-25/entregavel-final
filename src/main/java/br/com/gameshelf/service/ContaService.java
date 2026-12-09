package br.com.gameshelf.service;

import br.com.gameshelf.dto.CadastroRequest;
import br.com.gameshelf.dto.ContaResponse;
import br.com.gameshelf.dto.LoginRequest;
import br.com.gameshelf.entity.Cliente;
import br.com.gameshelf.repository.ClienteRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ContaService {
    private final ClienteRepository clientes;
    private final PasswordEncoder encoder;

    public ContaService(ClienteRepository clientes, PasswordEncoder encoder) {
        this.clientes = clientes;
        this.encoder = encoder;
    }

    @Transactional
    public ContaResponse cadastrar(CadastroRequest request) {
        if (clientes.existsByEmailIgnoreCase(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este e-mail já possui cadastro.");
        }
        Cliente cliente = new Cliente();
        cliente.setEmail(request.email().trim().toLowerCase());
        cliente.setNome(request.email().substring(0, request.email().indexOf('@')));
        cliente.setSenhaHash(encoder.encode(request.senha()));
        return resposta(clientes.save(cliente));
    }

    public ContaResponse entrar(LoginRequest request) {
        Cliente cliente = clientes.findByEmailIgnoreCase(request.email())
            .filter(c -> c.getSenhaHash() != null && encoder.matches(request.senha(), c.getSenhaHash()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos."));
        return resposta(cliente);
    }

    private ContaResponse resposta(Cliente cliente) { return new ContaResponse(cliente.getId(), cliente.getEmail()); }
}
