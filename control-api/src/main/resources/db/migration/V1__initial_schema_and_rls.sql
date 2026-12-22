-- APIForge V1: Multi-tenant schema with PostgreSQL Row-Level Security (RLS)
-- All timestamps are stored in UTC (TIMESTAMPTZ).

CREATE TABLE IF NOT EXISTS organization (
    id          UUID PRIMARY KEY,
    slug        VARCHAR(80)  NOT NULL UNIQUE,
    name        VARCHAR(160) NOT NULL,
    status      VARCHAR(24)  NOT NULL DEFAULT 'ACTIVE',
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_user (
    id            UUID PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    display_name  VARCHAR(160) NOT NULL,
    password_hash TEXT         NOT NULL,
    status        VARCHAR(24)  NOT NULL DEFAULT 'ACTIVE',
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS membership (
    id              UUID PRIMARY KEY,
    organization_id UUID        NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    user_id         UUID        NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
    role            VARCHAR(32) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, user_id)
);

CREATE TABLE IF NOT EXISTS service (
    id              UUID PRIMARY KEY,
    organization_id UUID         NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    slug            VARCHAR(80)  NOT NULL,
    name            VARCHAR(160) NOT NULL,
    description     TEXT,
    upstream_url    TEXT         NOT NULL,
    visibility      VARCHAR(24)  NOT NULL DEFAULT 'PRIVATE',
    status          VARCHAR(24)  NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, slug)
);

CREATE TABLE IF NOT EXISTS api_version (
    id              UUID PRIMARY KEY,
    organization_id UUID        NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    service_id      UUID        NOT NULL REFERENCES service(id) ON DELETE CASCADE,
    version_tag     VARCHAR(32) NOT NULL,
    lifecycle       VARCHAR(24) NOT NULL DEFAULT 'DRAFT',
    deprecated_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (service_id, version_tag)
);

CREATE TABLE IF NOT EXISTS endpoint (
    id              UUID PRIMARY KEY,
    organization_id UUID         NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    api_version_id  UUID         NOT NULL REFERENCES api_version(id) ON DELETE CASCADE,
    http_method     VARCHAR(10)  NOT NULL,
    path_pattern    VARCHAR(255) NOT NULL,
    required_scope  VARCHAR(80),
    summary         VARCHAR(255),
    enabled         BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    UNIQUE (api_version_id, http_method, path_pattern)
);

CREATE TABLE IF NOT EXISTS openapi_spec (
    id              UUID PRIMARY KEY,
    organization_id UUID        NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    api_version_id  UUID        NOT NULL UNIQUE REFERENCES api_version(id) ON DELETE CASCADE,
    spec_version    VARCHAR(16) NOT NULL,
    content_format  VARCHAR(16) NOT NULL,
    raw_content     TEXT        NOT NULL,
    content_sha256  VARCHAR(64) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS consumer (
    id              UUID PRIMARY KEY,
    organization_id UUID         NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    name            VARCHAR(160) NOT NULL,
    contact_email   VARCHAR(255),
    status          VARCHAR(24)  NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rate_limit_policy (
    id                  UUID PRIMARY KEY,
    organization_id     UUID         NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    name                VARCHAR(120) NOT NULL,
    requests_per_window INTEGER      NOT NULL CHECK (requests_per_window > 0),
    window_seconds      INTEGER      NOT NULL CHECK (window_seconds > 0),
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, name)
);

CREATE TABLE IF NOT EXISTS quota_policy (
    id              UUID PRIMARY KEY,
    organization_id UUID         NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    name            VARCHAR(120) NOT NULL,
    max_requests    BIGINT       NOT NULL CHECK (max_requests > 0),
    period_type     VARCHAR(16)  NOT NULL,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, name)
);

CREATE TABLE IF NOT EXISTS api_key (
    id                   UUID PRIMARY KEY,
    organization_id      UUID         NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    consumer_id          UUID         NOT NULL REFERENCES consumer(id) ON DELETE CASCADE,
    name                 VARCHAR(120) NOT NULL,
    key_prefix           VARCHAR(24)  NOT NULL,
    key_hash             VARCHAR(128) NOT NULL UNIQUE,
    scopes               TEXT[]       NOT NULL DEFAULT '{}',
    rate_limit_policy_id UUID         REFERENCES rate_limit_policy(id) ON DELETE SET NULL,
    quota_policy_id      UUID         REFERENCES quota_policy(id) ON DELETE SET NULL,
    status               VARCHAR(24)  NOT NULL DEFAULT 'ACTIVE',
    expires_at           TIMESTAMPTZ,
    revoked_at           TIMESTAMPTZ,
    created_at           TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_log (
    id              UUID PRIMARY KEY,
    organization_id UUID         NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    actor_user_id   UUID         REFERENCES app_user(id) ON DELETE SET NULL,
    action          VARCHAR(120) NOT NULL,
    resource_type   VARCHAR(80)  NOT NULL,
    resource_id     VARCHAR(120),
    request_id      VARCHAR(64),
    source_ip       VARCHAR(64),
    metadata_json   JSONB        NOT NULL DEFAULT '{}'::jsonb,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Partitioned telemetry tables (RANGE by UTC recorded_at)
CREATE TABLE IF NOT EXISTS request_metric (
    id              UUID        NOT NULL,
    organization_id UUID        NOT NULL,
    service_id      UUID        NOT NULL,
    api_version_id  UUID,
    consumer_id     UUID,
    request_id      VARCHAR(64) NOT NULL,
    http_method     VARCHAR(10) NOT NULL,
    path_pattern    VARCHAR(255) NOT NULL,
    status_code     INTEGER     NOT NULL,
    latency_ms      INTEGER     NOT NULL,
    gateway_overhead_ms INTEGER NOT NULL DEFAULT 0,
    recorded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id, recorded_at)
) PARTITION BY RANGE (recorded_at);

CREATE TABLE IF NOT EXISTS request_metric_2026_12
    PARTITION OF request_metric
    FOR VALUES FROM ('2026-12-01 00:00:00+00') TO ('2027-01-01 00:00:00+00');

CREATE TABLE IF NOT EXISTS request_metric_default
    PARTITION OF request_metric DEFAULT;

CREATE TABLE IF NOT EXISTS gateway_error (
    id              UUID        NOT NULL,
    organization_id UUID        NOT NULL,
    service_id      UUID,
    consumer_id     UUID,
    request_id      VARCHAR(64) NOT NULL,
    status_code     INTEGER     NOT NULL,
    error_type      VARCHAR(120) NOT NULL,
    error_message   TEXT        NOT NULL,
    recorded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id, recorded_at)
) PARTITION BY RANGE (recorded_at);

CREATE TABLE IF NOT EXISTS gateway_error_2026_12
    PARTITION OF gateway_error
    FOR VALUES FROM ('2026-12-01 00:00:00+00') TO ('2027-01-01 00:00:00+00');

CREATE TABLE IF NOT EXISTS gateway_error_default
    PARTITION OF gateway_error DEFAULT;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_service_org ON service(organization_id);
CREATE INDEX IF NOT EXISTS idx_api_key_org_prefix ON api_key(organization_id, key_prefix);
CREATE INDEX IF NOT EXISTS idx_request_metric_org_time ON request_metric(organization_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_gateway_error_org_time ON gateway_error(organization_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_log_org_time ON audit_log(organization_id, created_at DESC);

-- Enable & Force Row-Level Security on all tenant-scoped tables
DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'membership',
        'service',
        'api_version',
        'endpoint',
        'openapi_spec',
        'consumer',
        'rate_limit_policy',
        'quota_policy',
        'api_key',
        'audit_log',
        'request_metric',
        'gateway_error'
    ]
    LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
        EXECUTE format(
            'CREATE POLICY tenant_isolation_policy ON %I ' ||
            'USING (organization_id = NULLIF(current_setting(''app.current_org_id'', true), '''')::uuid) ' ||
            'WITH CHECK (organization_id = NULLIF(current_setting(''app.current_org_id'', true), '''')::uuid);',
            tbl
        );
    END LOOP;
END $$;

-- Least-privilege grants when roles exist
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'apiforge_app') THEN
        GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO apiforge_app;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'apiforge_telemetry') THEN
        GRANT INSERT, SELECT ON request_metric, gateway_error TO apiforge_telemetry;
    END IF;
END $$;
