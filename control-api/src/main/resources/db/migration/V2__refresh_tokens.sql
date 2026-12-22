-- APIForge V2: Refresh tokens with family-based rotation and reuse detection

CREATE TABLE IF NOT EXISTS refresh_token (
    id          UUID         PRIMARY KEY,
    user_id     UUID         NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
    org_id      UUID         NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    family_id   UUID         NOT NULL,
    token_hash  VARCHAR(128) NOT NULL UNIQUE,
    expires_at  TIMESTAMPTZ  NOT NULL,
    revoked_at  TIMESTAMPTZ,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refresh_token_family ON refresh_token(family_id);
CREATE INDEX IF NOT EXISTS idx_refresh_token_user ON refresh_token(user_id);

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'apiforge_app') THEN
        GRANT SELECT, INSERT, UPDATE, DELETE ON refresh_token TO apiforge_app;
    END IF;
END $$;
