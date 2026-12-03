-- Executar conectado ao banco postgres com um usuário administrador.
CREATE DATABASE gameshelf;
\connect gameshelf

CREATE TABLE cliente (
    id_cliente bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome varchar(120) NOT NULL,
    email varchar(254) NOT NULL UNIQUE,
    criado_em timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT cliente_email_formato CHECK (position('@' IN email) > 1)
);

CREATE TABLE categoria (
    id_categoria bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome varchar(60) NOT NULL UNIQUE
);

CREATE TABLE jogo (
    id_jogo bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_categoria bigint NOT NULL REFERENCES categoria(id_categoria),
    titulo varchar(160) NOT NULL UNIQUE,
    preco numeric(10,2) NOT NULL CHECK (preco >= 0),
    ativo boolean NOT NULL DEFAULT true,
    CONSTRAINT jogo_preco_centavos CHECK (preco = round(preco, 2))
);

CREATE TABLE pedido (
    id_pedido bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_cliente bigint NOT NULL REFERENCES cliente(id_cliente),
    criado_em timestamptz NOT NULL DEFAULT now(),
    status varchar(20) NOT NULL DEFAULT 'PENDENTE',
    CONSTRAINT pedido_status_valido CHECK (status IN ('PENDENTE', 'PAGO', 'CANCELADO'))
);

CREATE TABLE item_pedido (
    id_pedido bigint NOT NULL REFERENCES pedido(id_pedido) ON DELETE CASCADE,
    id_jogo bigint NOT NULL REFERENCES jogo(id_jogo),
    quantidade integer NOT NULL CHECK (quantidade > 0),
    preco_unitario numeric(10,2) NOT NULL CHECK (preco_unitario >= 0),
    PRIMARY KEY (id_pedido, id_jogo)
);
