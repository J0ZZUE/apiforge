# Architecture Overview

APIForge separates the **Data Plane** (`gateway`) from the **Control Plane** (`control-api`) and decouples analytics ingestion via **Valkey Streams** (`telemetry-worker`).

- **Multi-tenancy:** Shared PostgreSQL 18 database with mandatory `organization_id` and `ENABLE` + `FORCE ROW LEVEL SECURITY` (`app.current_org_id`). Application connects as `apiforge_app` (`NOBYPASSRLS`).
- **Rate Limiting & Quotas:** Atomic Lua Sliding Window Counter + periodic quota counter on **Valkey 8** (BSD-3-Clause).
- **Cache Invalidation:** L1 **Caffeine** (`30s` TTL) invalidated immediately via Valkey Pub/Sub channel `apiforge:events:invalidation`.
- **Security:** `SecretRedactor` scrubs headers/keys before logs or error storage; `SsrfGuard` blocks private, loopback, and cloud metadata IPs.
