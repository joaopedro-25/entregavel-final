CREATE INDEX idx_jogo_categoria_titulo ON jogo (id_categoria, titulo) WHERE ativo;
CREATE INDEX idx_pedido_cliente_data ON pedido (id_cliente, criado_em DESC);
CREATE INDEX idx_cliente_email ON cliente (email);

EXPLAIN SELECT id_jogo, titulo, preco
FROM jogo
WHERE id_categoria = 1 AND ativo
ORDER BY titulo;
