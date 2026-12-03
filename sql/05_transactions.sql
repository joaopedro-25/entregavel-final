-- Compra confirmada: pedido e itens são persistidos juntos.
BEGIN;
WITH novo_pedido AS (
    INSERT INTO pedido (id_cliente, status) VALUES (1, 'PAGO') RETURNING id_pedido
)
INSERT INTO item_pedido (id_pedido, id_jogo, quantidade, preco_unitario)
SELECT id_pedido, 3, 1, (SELECT preco FROM jogo WHERE id_jogo = 3) FROM novo_pedido;
COMMIT;

-- Falha simulada após criar o pedido: ROLLBACK remove o pedido e seus itens.
BEGIN;
INSERT INTO pedido (id_cliente, status) VALUES (2, 'PENDENTE');
INSERT INTO item_pedido (id_pedido, id_jogo, quantidade, preco_unitario)
VALUES (currval(pg_get_serial_sequence('pedido', 'id_pedido')), 999999, 1, 10.00);
ROLLBACK;

-- Conferência: pedido confirmado existe; o pedido da simulação não foi persistido.
SELECT status, count(*) AS quantidade FROM pedido GROUP BY status ORDER BY status;
