CREATE TABLE IF NOT EXISTS projetos(id text PRIMARY KEY, estado jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS sessoes (
    token_hash text PRIMARY KEY, projeto text NOT NULL REFERENCES projetos(id) ON DELETE CASCADE,
    papel text NOT NULL CHECK(papel IN ('consultor','cliente')), nome text NOT NULL,
    expira timestamptz NOT NULL DEFAULT now()+ interval '8 hours'
);
