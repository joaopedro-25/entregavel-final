-- Executar como administrador. Os papéis não possuem senha e não podem fazer login.
CREATE ROLE gameshelf_admin NOLOGIN;
CREATE ROLE gameshelf_analyst NOLOGIN;

GRANT CONNECT ON DATABASE gameshelf TO gameshelf_admin, gameshelf_analyst;
GRANT USAGE ON SCHEMA public TO gameshelf_admin, gameshelf_analyst;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO gameshelf_admin;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO gameshelf_admin;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO gameshelf_analyst;

-- Demonstração: SELECT funciona para analista.
SET ROLE gameshelf_analyst;
SELECT id_jogo, titulo FROM jogo ORDER BY id_jogo LIMIT 1;
RESET ROLE;

-- Executar este bloco após o anterior para conferir a negação esperada.
-- psql segue adiante por padrão, então o erro é observável sem interromper outros scripts.
SET ROLE gameshelf_analyst;
DELETE FROM jogo WHERE id_jogo = -1; -- Esperado: permission denied for table jogo
RESET ROLE;
