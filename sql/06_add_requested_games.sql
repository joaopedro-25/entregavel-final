-- Pode ser executado no banco entregavel vazio ou já populado; não duplica dados.
INSERT INTO categoria (nome) VALUES
    ('Aventura'), ('RPG'), ('Estratégia'), ('Corrida'), ('Indie'),
    ('FPS'), ('Ação'), ('Sandbox')
ON CONFLICT (nome) DO NOTHING;

INSERT INTO jogo (id_categoria, titulo, preco)
SELECT c.id_categoria, g.titulo, g.preco
FROM (VALUES
    ('Aventura', 'TOEM: A Photo Adventure', 59.90::numeric),
    ('RPG', 'The Witcher 3: Wild Hunt', 89.90::numeric),
    ('Estratégia', 'Sid Meier’s Civilization VI', 49.90::numeric),
    ('Corrida', 'Forza Horizon 5', 39.90::numeric),
    ('Indie', 'Hollow Knight', 24.90::numeric),
    ('FPS', 'Half-Life 2', 19.90::numeric),
    ('Aventura', 'Grand Theft Auto VI', 349.90::numeric),
    ('Sandbox', 'Minecraft', 149.90::numeric),
    ('FPS', 'DOOM (2016)', 79.90::numeric),
    ('Ação', 'Duke Nukem Forever', 29.90::numeric),
    ('Ação', 'Batman: Arkham City', 39.90::numeric)
) AS g(categoria, titulo, preco)
JOIN categoria c ON c.nome = g.categoria
ON CONFLICT (titulo) DO NOTHING;
