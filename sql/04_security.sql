-- Executar como administrador. Os papéis não possuem senha e não podem fazer login.
CREATE ROLE entregavel_admin NOLOGIN;
CREATE ROLE entregavel_analyst NOLOGIN;

GRANT CONNECT ON DATABASE entregavel TO entregavel_admin, entregavel_analyst;
GRANT USAGE ON SCHEMA public TO entregavel_admin, entregavel_analyst;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO entregavel_admin;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO entregavel_admin;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO entregavel_analyst;

-- Demonstração: SELECT funciona para analista.
SET ROLE entregavel_analyst;
SELECT id_jogo, titulo FROM jogo ORDER BY id_jogo LIMIT 1;
RESET ROLE;

-- Executar este bloco após o anterior para conferir a negação esperada.
-- psql segue adiante por padrão, então o erro é observável sem interromper outros scripts.
SET ROLE entregavel_analyst;
DELETE FROM jogo WHERE id_jogo = -1; -- Esperado: permission denied for table jogo
RESET ROLE;
