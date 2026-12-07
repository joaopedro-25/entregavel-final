package br.com.gameshelf;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    OpenAPI gameShelfOpenAPI() {
        return new OpenAPI().info(new Info()
            .title("GameShelf API")
            .version("1.0.0")
            .description("API para catálogo de jogos, clientes e pedidos da GameShelf."));
    }
}
