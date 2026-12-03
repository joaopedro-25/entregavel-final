INSERT INTO categoria (nome) VALUES
('Aventura'), ('RPG'), ('Estratégia'), ('Corrida'), ('Indie');

INSERT INTO cliente (nome, email) VALUES
('Ana Lima', 'ana@example.test'),
('Bruno Costa', 'bruno@example.test'),
('Carla Souza', 'carla@example.test'),
('Diego Alves', 'diego@example.test'),
('Eva Martins', 'eva@example.test');

INSERT INTO jogo (id_categoria, titulo, preco) VALUES
(1, 'Ilha dos Ventos', 59.90),
(2, 'Reinos de Cinza', 89.90),
(3, 'Fronteiras Estelares', 49.90),
(4, 'Rota da Aurora', 39.90),
(5, 'Pequeno Atlas', 24.90);

INSERT INTO pedido (id_cliente, status) VALUES
(1, 'PAGO'), (2, 'PENDENTE'), (3, 'PAGO'), (4, 'CANCELADO'), (5, 'PAGO');

INSERT INTO item_pedido (id_pedido, id_jogo, quantidade, preco_unitario) VALUES
(1, 1, 1, 59.90), (1, 2, 1, 89.90),
(2, 3, 1, 49.90),
(3, 4, 1, 39.90), (3, 5, 2, 24.90),
(4, 1, 1, 59.90),
(5, 2, 1, 89.90);
