# Resumen de Arquitectura

APIForge separa el **Data Plane** (`gateway`) del **Control Plane** (`control-api`) y desacopla la ingesta de analítica mediante **Valkey Streams** (`telemetry-worker`).

- **Multi-tenancy:** Base de datos PostgreSQL 18 compartida con `organization_id` obligatorio y `ENABLE` + `FORCE ROW LEVEL SECURITY` (`app.current_org_id`). La aplicación se conecta como `apiforge_app` (`NOBYPASSRLS`).
- **Rate Limiting y Cuotas:** Script Lua atómico (*Sliding Window Counter* + contador de cuota periódica) en **Valkey 8** (BSD-3-Clause).
- **Invalidación de Caché:** Caché L1 **Caffeine** (`30s` TTL) invalidada al instante vía Valkey Pub/Sub en `apiforge:events:invalidation`.
- **Seguridad:** `SecretRedactor` redacta encabezados y claves sensibles antes de logs o almacenamiento de errores; `SsrfGuard` bloquea IPs privadas, *loopback* y metadata cloud.
