package br.com.gameshelf.service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
public final class ApiErrors {
    private ApiErrors() { }
    public static ResponseStatusException notFound(String entity, Long id) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, entity + " não encontrado(a): " + id);
    }
}
