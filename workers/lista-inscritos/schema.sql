-- Fila das inscrições da Brazilian Conference que ainda não chegaram ao Post Master (a base única desde 21/10/2026).
CREATE TABLE IF NOT EXISTS leads (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  nome       TEXT NOT NULL,
  email      TEXT NOT NULL,
  telefone   TEXT NOT NULL,
  origem     TEXT,
  convidado_por TEXT,
  utm_source TEXT,  -- quem trouxe (utm_source ou ?id= do link); banco antigo: ALTER TABLE leads ADD COLUMN utm_source TEXT
  utm_json   TEXT,  -- as UTMs para reenviar ao Post Master (fila); banco antigo: ALTER TABLE leads ADD COLUMN utm_json TEXT
  tentativas INTEGER NOT NULL DEFAULT 0,  -- banco antigo: ALTER TABLE leads ADD COLUMN tentativas INTEGER NOT NULL DEFAULT 0
  user_agent TEXT,
  criado_em  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS leads_email ON leads (email);

-- Inscrições da apresentação online (home de brandpartner.team), com toda a localização:
-- a do aparelho (fuso, idioma), enviada pela página, e a do IP, que a Cloudflare calcula
-- no Worker (request.cf) e a pessoa não consegue alterar.
CREATE TABLE IF NOT EXISTS apresentacao_inscritos (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  nome             TEXT NOT NULL,
  email            TEXT NOT NULL,
  telefone         TEXT NOT NULL,           -- E.164: +5511961234567
  -- sessão escolhida
  horario_id       TEXT,                    -- id do EverWebinar ("10|2026-10-16 11:00")
  sessao_inicio    TEXT,                    -- instante em UTC
  sessao_local     TEXT,                    -- como a pessoa viu: "Sexta-feira, 16/10/26 11:00 am"
  -- aparelho
  fuso_aparelho    TEXT,                    -- IANA: America/Sao_Paulo
  fuso_gmt         TEXT,                    -- GMT-3
  fuso_nome        TEXT,                    -- Horário de Brasília
  idioma           TEXT,                    -- pt-BR
  -- IP (Cloudflare)
  ip_pais          TEXT,                    -- BR
  ip_estado        TEXT,                    -- São Paulo
  ip_estado_codigo TEXT,                    -- SP
  ip_cidade        TEXT,
  ip_cep           TEXT,
  ip_latitude      REAL,
  ip_longitude     REAL,
  ip_fuso          TEXT,                    -- fuso do IP (IANA)
  ip_continente    TEXT,
  ip_provedor      TEXT,                    -- operadora / rede
  -- origem
  utm_source       TEXT,
  utm_medium       TEXT,
  utm_campaign     TEXT,
  utm_content      TEXT,
  utm_term         TEXT,
  referrer         TEXT,
  pagina           TEXT,
  user_agent       TEXT,
  criado_em        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  -- EverWebinar: id do inscrito e os links individuais
  everwebinar_user_id TEXT,
  sala_url         TEXT,
  replay_url       TEXT
);

CREATE INDEX IF NOT EXISTS apresentacao_inscritos_email ON apresentacao_inscritos (email);
CREATE INDEX IF NOT EXISTS apresentacao_inscritos_data ON apresentacao_inscritos (criado_em);
