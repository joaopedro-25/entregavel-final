-- Execute no banco entregavel antes de iniciar o backend atualizado.
ALTER TABLE cliente ADD COLUMN IF NOT EXISTS senha_hash varchar(60);
