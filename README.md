# GameShelf — loja online de jogos digitais

Projeto individual de banco de dados para uma loja fictícia de jogos digitais. O escopo cobre o modelo conceitual e lógico até a 3FN (semana 15) e a implementação física, dados, índices, permissões e transações no PostgreSQL (semana 16).

## Escopo

Clientes consultam jogos e fazem pedidos. Cada pedido pode conter vários jogos, e cada jogo pode aparecer em vários pedidos. O relacionamento N:N é resolvido pela entidade associativa `item_pedido`. A loja registra o preço praticado no momento da compra para preservar o histórico mesmo que o preço de catálogo mude. O pagamento é simulado, sem integração externa.

## Modelo conceitual

```mermaid
erDiagram
    CLIENTE ||--o{ PEDIDO : realiza
    PEDIDO ||--|{ ITEM_PEDIDO : contem
    JOGO ||--o{ ITEM_PEDIDO : aparece_em
    CATEGORIA ||--o{ JOGO : classifica
    CLIENTE {
        bigint id_cliente PK
        varchar nome
        varchar email UK
    }
    CATEGORIA {
        bigint id_categoria PK
        varchar nome UK
    }
    JOGO {
        bigint id_jogo PK
        bigint id_categoria FK
        varchar titulo
        numeric preco
    }
    PEDIDO {
        bigint id_pedido PK
        bigint id_cliente FK
        timestamptz criado_em
        varchar status
    }
    ITEM_PEDIDO {
        bigint id_pedido PK,FK
        bigint id_jogo PK,FK
        integer quantidade
        numeric preco_unitario
    }
```

## Normalização

- **1FN:** cada campo guarda um valor atômico. Os jogos de um pedido ficam em linhas separadas de `item_pedido`, sem lista ou array dentro de `pedido`.
- **2FN:** os atributos de `item_pedido` dependem da chave composta completa (`id_pedido`, `id_jogo`). Dados do cliente, pedido e jogo ficam em suas próprias tabelas.
- **3FN:** nome e e-mail do cliente dependem apenas de `id_cliente`; nome da categoria depende de `id_categoria`; título e preço atual dependem de `id_jogo`. Não copiamos dados de cliente ou categoria para pedido/jogo. `preco_unitario` em `item_pedido` é uma fotografia histórica do preço acordado no pedido, necessária para preservar compras passadas.

### Exemplo de anomalia corrigida

Uma tabela única com `email_cliente`, `nome_cliente`, `pedido`, `jogo` e `preco` repetiria os dados do cliente e do pedido em cada jogo comprado. Alterar o e-mail exigiria várias atualizações, inserir um cliente sem pedido seria difícil e excluir o último item poderia apagar informações do pedido. Separando `cliente`, `pedido`, `jogo` e `item_pedido`, cada fato é registrado uma vez e as FKs mantêm as relações válidas.

## Executar no PostgreSQL

Use PostgreSQL 18.6 (versão verificada no ambiente local). O banco `entregavel` já foi criado no DBeaver. Conecte-se a ele e execute os arquivos nesta ordem usando um usuário administrador:

```sh
psql -v ON_ERROR_STOP=1 -d postgres -f 01_ddl.sql
psql -v ON_ERROR_STOP=1 -d entregavel -f 02_dml.sql
psql -v ON_ERROR_STOP=1 -d entregavel -f 03_indexes.sql
psql -v ON_ERROR_STOP=1 -d entregavel -f 04_security.sql
psql -v ON_ERROR_STOP=1 -d entregavel -f 05_transactions.sql
```

O primeiro script cria o banco `entregavel` e as tabelas. Os dados de teste incluem pelo menos cinco registros nas tabelas principais. O script de segurança cria os papéis `entregavel_admin` e `entregavel_analyst` como `NOLOGIN` e usa `SET ROLE` para demonstrar privilégios sem gravar senhas no repositório. Para login real, um administrador pode criar usuários locais e associá-los a esses papéis fora dos scripts versionados.

## Índices e plano de consulta

O script `03_indexes.sql` cria índices para e-mail, categoria/título e pedidos recentes por cliente. Ele inclui `EXPLAIN` de uma consulta de catálogo. Em tabelas pequenas o PostgreSQL pode preferir uma leitura sequencial, então o plano não garante `Index Scan` com a massa didática. Os índices continuam disponíveis para quando o volume justificar seu uso.

Índices aceleram consultas, mas ocupam espaço e tornam inserções, atualizações e exclusões mais custosas porque também precisam ser mantidos. Por isso criamos índices para buscas previstas, sem indexar indiscriminadamente todas as colunas.

## Segurança e permissões

`entregavel_admin` recebe leitura, escrita e exclusão nas tabelas. `entregavel_analyst` recebe somente `SELECT`. O final de `04_security.sql` tenta executar um `DELETE` como analista. Essa instrução deve falhar com erro de permissão negada, por isso o arquivo é executado separado dos demais, sem `ON_ERROR_STOP`.

O princípio do menor privilégio limita o impacto de erros e acessos indevidos. Em produção, credenciais devem ser criadas e armazenadas fora do repositório, e a aplicação deve usar um usuário próprio com permissões mínimas.

## Transação de pedido

`05_transactions.sql` executa duas demonstrações. A primeira insere um pedido e seus itens no mesmo bloco e confirma com `COMMIT`. A segunda demonstração roda em `ROLLBACK`, então o pedido de teste não permanece no banco. Se qualquer inserção dentro do bloco falhar, o PostgreSQL marca a transação como abortada e nenhuma alteração é confirmada.

## Reflexão sobre integridade

A normalização reduz repetição e evita anomalias de inserção, atualização e exclusão. A PK identifica cada linha sem ambiguidade. A FK garante que um pedido aponte para um cliente existente e que cada item aponte para um pedido e jogo existentes, evitando relacionamentos órfãos.

## Estrutura

- `sql/01_ddl.sql` — banco, tabelas, PK, FK e restrições.
- `sql/02_dml.sql` — dados fictícios de teste.
- `sql/03_indexes.sql` — índices e consulta com `EXPLAIN`.
- `sql/04_security.sql` — papéis e teste de permissão negada.
- `sql/05_transactions.sql` — pedido confirmado e rollback demonstrativo.
- `sql/06_add_requested_games.sql` — acrescenta categorias e jogos solicitados sem recriar as tabelas.

**Apresentação individual:** explicar o MER, a tabela associativa, normalização, índices, menor privilégio e a atomicidade da transação.

## API Spring Boot

O backend usa Spring Boot, Spring Web, Spring Data JPA, Bean Validation, PostgreSQL Driver e springdoc-openapi para documentar o Swagger. O mapeamento cobre `cliente`, `categoria`, `jogo`, `pedido` e `item_pedido`. O schema precisa estar criado antes de iniciar a API; `ddl-auto=validate` verifica o mapeamento sem alterar as tabelas.

### Executar

1. Execute os scripts SQL no banco `entregavel` conforme as instruções acima.
2. Use Java 21 e Maven. Configure a conexão (ou ajuste os valores padrão em `src/main/resources/application.properties`):

```sh
export DB_URL=jdbc:postgresql://localhost:5432/entregavel
export DB_USER=postgres
export DB_PASSWORD=sua_senha
mvn spring-boot:run
```

3. Abra o Swagger em `http://localhost:8080/swagger-ui.html` (especificação JSON: `/v3/api-docs`).

### Endpoints

- `/api/clientes` — listar, consultar por ID e cadastrar clientes.
- `/api/auth/cadastro` — cria uma conta de cliente com e-mail e senha armazenada em hash BCrypt; exige senha com 8 a 72 caracteres.
- `/api/auth/login` — valida e-mail e senha e retorna o ID/e-mail da conta.
- `/api/categorias` — listar e cadastrar categorias.
- `/api/jogos` — listar jogos ativos, filtrar por categoria (`?categoriaId=...`), consultar por ID, cadastrar e atualizar. `DELETE /api/jogos/{id}` desativa o jogo para preservar itens de pedidos já existentes.
- `/api/pedidos` — listar, consultar por ID e criar pedido com itens. O pedido e os itens são salvos na mesma transação, e cada item guarda uma cópia do preço atual.

O catálogo segue a separação controller → service → repository. A vitrine React consulta `GET /api/jogos` e `GET /api/categorias` em `http://localhost:8080`; o backend permite CORS para origens locais em `localhost`. O indicador da página informa quando a API não responde. Swagger: `http://localhost:8080/swagger-ui.html`.

Para contas em bancos já criados, execute `sql/07_cliente_senha.sql` antes de iniciar a versão atualizada. Cadastros novos usam BCrypt; clientes antigos sem hash devem criar uma conta nova para usar o login. O cadastro simples usa o trecho do e-mail antes de `@` como nome inicial.

Os preços da massa de demonstração são valores ilustrativos, não preços oficiais de loja. `sql/06_add_requested_games.sql` pode ser executado no banco existente para incluir Half-Life 2, Grand Theft Auto VI, Minecraft, DOOM (2016), Duke Nukem Forever e Batman: Arkham City.

Credenciais não devem ser versionadas. O arquivo `.env.example` mostra as variáveis necessárias; copie e ajuste para seu ambiente.
