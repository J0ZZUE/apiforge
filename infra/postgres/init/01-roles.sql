-- APIForge local development roles (least-privilege)
-- NOTE: Passwords below are strictly for local Docker Compose development.

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'apiforge_migrator') THEN
        CREATE ROLE apiforge_migrator LOGIN PASSWORD 'local_dev_migrator_pw' NOSUPERUSER NOCREATEDB NOCREATEROLE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'apiforge_app') THEN
        CREATE ROLE apiforge_app LOGIN PASSWORD 'local_dev_app_pw' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'apiforge_telemetry') THEN
        CREATE ROLE apiforge_telemetry LOGIN PASSWORD 'local_dev_telemetry_pw' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
    END IF;
END $$;

GRANT USAGE, CREATE ON SCHEMA public TO apiforge_migrator;
GRANT USAGE ON SCHEMA public TO apiforge_app;
GRANT USAGE ON SCHEMA public TO apiforge_telemetry;
