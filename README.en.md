<a id="top"></a>
<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/banner-light.svg" />
    <img alt="APIForge — Multi-tenant API Management Platform" src="docs/banner-dark.svg" width="100%" />
  </picture>

  <br />

  <p><a href="README.md">Español</a> · <strong>English</strong></p>

  <p>
    <a href="https://github.com/J0ZZUE/apiforge/actions/workflows/ci.yml"><img src="https://github.com/J0ZZUE/apiforge/actions/workflows/ci.yml/badge.svg" alt="CI Status" /></a>
    <img src="https://img.shields.io/badge/Java-25%20LTS-161B24?style=flat-square&amp;labelColor=0D0F14&amp;logo=openjdk&amp;logoColor=CBD5E1" alt="Java 25 LTS" />
    <img src="https://img.shields.io/badge/Spring%20Boot-4.2.1-161B24?style=flat-square&amp;labelColor=0D0F14&amp;logo=springboot&amp;logoColor=CBD5E1" alt="Spring Boot 4.2.1" />
    <img src="https://img.shields.io/badge/PostgreSQL-18%20RLS-161B24?style=flat-square&amp;labelColor=0D0F14&amp;logo=postgresql&amp;logoColor=CBD5E1" alt="PostgreSQL 18 RLS" />
    <img src="https://img.shields.io/badge/License-MIT-161B24?style=flat-square&amp;labelColor=0D0F14" alt="MIT License" />
    <a href="https://j0zzue.github.io/#lab"><img src="https://img.shields.io/badge/Studio-Interactive%20Lab%20%E2%86%97-1F4E54?style=flat-square&amp;labelColor=0D0F14" alt="Interactive Lab" /></a>
  </p>

  <p>
    <a href="#why-apiforge"><strong>Why APIForge</strong></a> ·
    <a href="#quick-start"><strong>Quick Start</strong></a> ·
    <a href="#architecture--decisions"><strong>Architecture</strong></a> ·
    <a href="#telemetry--evidence"><strong>Telemetry</strong></a> ·
    <a href="#interface--scenarios"><strong>Interface &amp; Scenarios</strong></a>
  </p>

  <p>
    <sub>
      <strong>APIForge</strong> registers, versions, protects, and analyzes APIs from a multi-tenant control plane paired with a <strong>reactive API Gateway</strong> — with <strong>PostgreSQL 18 RLS</strong>, atomic <strong>Valkey 8 Lua</strong> rate limiting, and an integrated <strong>Developer Portal</strong>.
    </sub>
  </p>
</div>

<p align="center">
  <img src="docs/demo.webp" alt="APIForge — 1440×900 lossless live demo (Lua 429, SsrfGuard, SecretRedactor, Maven 5/5)" width="100%" />
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/bento-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/bento-light.svg" />
    <img alt="Core pillars of APIForge" src="docs/bento-dark.svg" width="100%" />
  </picture>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/divider-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="docs/divider-light.svg" />
  <img alt="" src="docs/divider-dark.svg" width="100%" />
</picture>

## Why APIForge

1. **True Data Plane / Control Plane separation:** traffic flows through a reactive Netty gateway (`gateway/`), decoupled from `control-api/` and asynchronous telemetry ingestion (`telemetry-worker/`).
2. **Verifiable multi-tenant isolation:** shared PostgreSQL 18 schema with mandatory `organization_id`, `ENABLE` + `FORCE ROW LEVEL SECURITY`, and runtime role `apiforge_app` with **`NOBYPASSRLS`**.
3. **Clean licensing & predictable latency:** **Valkey 8 (BSD-3-Clause)** powers atomic Lua rate limiting, quotas, and instant Pub/Sub key revocation (`< 2 s`).
4. **Accessible, cohesive UI:** Dark-first console with calibrated Light mode parity (**WCAG 2.1 AA**), `⌘K` palette, *Request Inspector Drawer*, and clear split between **Admin Console** and **Developer Portal**.

| Capability | **APIForge** | Isolated proxies / static docs |
| :--- | :---: | :---: |
| **Decoupled Data &amp; Control Planes** | ✓ Reactive `gateway` + `control-api` + `telemetry-worker` | ~ Coupled single process |
| **Engine-level multi-tenant isolation** | ✓ PostgreSQL 18 `FORCE RLS` + `NOBYPASSRLS` | ✗ App-only filters |
| **Distributed rate limiting &amp; quotas** | ✓ Atomic Lua script on Valkey 8 (BSD-3) | ~ Local counters |
| **Instant API key revocation** | ✓ Pub/Sub L1/L2 (`< 2 s`) | ~ Waits for TTL |
| **Mandatory secret redaction** | ✓ `SecretRedactor` in logs, audit &amp; errors | ✗ Leak risk |
| **Anti-SSRF upstream protection** | ✓ Blocks RFC1918 &amp; cloud metadata IPs | ~ Unchecked URLs |

> [!TIP]
> **Security by design:** logs and error records never store `Authorization`, `X-API-Key`, or cookies (`SecretRedactor`). Upstream URLs enforce **Anti-SSRF** validation (`SsrfGuard`), blocking RFC1918, loopback, and `169.254.169.254`.

### Quick Start

```bash
# 1. Core infrastructure (PostgreSQL 18 + Valkey 8 + upstream-demo)
docker compose -f infra/docker-compose.yml up -d

# 2. Backend (Java 25 LTS — 5 Maven modules)
./mvnw -B test

# 3. Frontend (Admin Console + Developer Portal)
cd web && npm install && npm run dev
```

---

## Architecture & Decisions

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/workflow-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/workflow-light.svg" />
    <img alt="APIForge 4-stage request workflow" src="docs/workflow-dark.svg" width="100%" />
  </picture>
</p>

| Decision | Why it was chosen | Accepted trade-off & mitigation |
| :--- | :--- | :--- |
| **Reactive Netty gateway decoupled from Control API** | Isolates proxy latency (`8.4 ms p95`) from admin queries. | State sync needed; mitigated with Caffeine L1 cache + Pub/Sub `< 2 s`. |
| **PostgreSQL 18 `FORCE RLS` + `NOBYPASSRLS`** | Enforces tenant isolation directly inside the SQL engine. | Strict `SET LOCAL app.current_org_id` discipline per transaction. |
| **Valkey 8 Lua Sliding Window** | Atomic `O(1)` 1-RTT rate limits with zero race conditions & clean license. | Places Valkey on the quota hot path. |
| **Async telemetry via Valkey Streams** | Protects proxy throughput by decoupling analytics writes & DLQ. | Brief eventual consistency on dashboards. |

<details>
<summary><strong>Core Endpoints &amp; REST Contract (<code>/api/v1</code> &amp; <code>/gw</code>)</strong></summary>

<br />

| Area | Routes |
| :--- | :--- |
| **Data Plane (Gateway)** | `/gw/{orgSlug}/{serviceSlug}/{versionTag}/...` (`X-API-Key` or `Bearer`) |
| **Auth &amp; sessions** | `POST /api/v1/auth/register`, `/login`, `/refresh`, `GET /.well-known/jwks.json` |
| **Services &amp; OpenAPI** | `/api/v1/services`, `/{id}/versions`, `/versions/{id}/openapi`, `/{id}/diff` |
| **Keys &amp; policies** | `/api/v1/consumers`, `/api/v1/api-keys`, `/{id}/revoke`, `/api/v1/policies/*` |
| **Audit &amp; errors** | `/api/v1/audit-logs`, `/api/v1/analytics/summary`, `/api/v1/errors` |

</details>

<details>
<summary><strong>Design System &amp; Color Tokens</strong></summary>

<br />

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/palette-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/palette-light.svg" />
    <img alt="APIForge color tokens" src="docs/palette-dark.svg" width="100%" />
  </picture>
</p>

</details>

<details>
<summary><strong>Repository Structure</strong></summary>

<br />

```text
apiforge/
├── shared-kernel/      # SecretRedactor, SsrfGuard, TenantContext, ProblemTypes (RFC 9457)
├── gateway/            # Reactive Data Plane (filters 1-6, Caffeine L1, Valkey Lua, Streams)
├── control-api/        # Control Plane (RS256/Argon2id, Flyway V1/V2 + RLS, OpenAPI)
├── telemetry-worker/   # Valkey Streams consumer group, DLQ & API Health Score
├── web/                # Admin Console + Developer Portal (React 19, Vite, Tailwind v4)
├── infra/              # Docker Compose, PostgreSQL roles, Grafana, k6, K8s, Terraform
└── docs/               # en/, es/, decisions/ADR-001..005, SVGs & screenshots
```

</details>

---

## Telemetry & Evidence

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/tests-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/tests-light.svg" />
    <img alt="APIForge verified execution evidence" src="docs/tests-dark.svg" width="100%" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/benchmarks-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/benchmarks-light.svg" />
    <img alt="APIForge Data Plane latency overhead and multi-tenant isolation telemetry" src="docs/benchmarks-dark.svg" width="100%" />
  </picture>
</p>

<sub>Architecture deep-dive &amp; ADRs: [`docs/en/architecture/overview.md`](docs/en/architecture/overview.md).</sub>

---

## Interface & Scenarios

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/overview-dark.png" alt="APIForge Admin Console dark" width="100%" />
      <br />
      <sub><strong>Admin Console (Dark)</strong> — Health Score <code>92/100</code> &amp; <code>8.4 ms p95</code>.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/inspector-dark.png" alt="Request Inspector Drawer" width="100%" />
      <br />
      <sub><strong>Request Inspector</strong> — Redacted headers &amp; RFC 9457 detail.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/services-dark.png" alt="Services catalog and OpenAPI Diff" width="100%" />
      <br />
      <sub><strong>Services &amp; OpenAPI</strong> — SSRF-validated onboarding &amp; <code>v1 → v2</code> diff.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/portal-dark.png" alt="Developer Portal" width="100%" />
      <br />
      <sub><strong>Developer Portal</strong> — Published catalog &amp; <em>API Playground</em>.</sub>
    </td>
  </tr>
</table>

<details open>
<summary><strong>Scenario 1 — Multi-Tenant Isolation with PostgreSQL 18 <code>FORCE RLS</code></strong></summary>

```sql
SET LOCAL app.current_org_id = 'org_acme_demo';
SELECT id, name FROM services;
-- Returns only 'org_acme_demo' rows; apiforge_app runs with NOBYPASSRLS.
```

</details>

<details>
<summary><strong>Scenario 2 — Burst Stopped by Atomic Lua Sliding Window (Valkey 8)</strong></summary>

```bash
for i in $(seq 1 6); do curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8080/gw/acme/orders -H "X-API-Key: $API_KEY"; done
# 200, 200, 200, 200, 200, 429 (application/problem+json)
```

</details>

<details>
<summary><strong>Scenario 3 — API Key Revocation in <code>&lt; 2 s</code> &amp; Secret Redaction</strong></summary>

```text
[control-api] key_revoked org=acme key_id=ak_91f4 pubsub=published
[gateway]     401 Unauthorized Authorization=[REDACTED] X-API-Key=[REDACTED]
```

</details>

<details>
<summary><strong>Scenario 4 — Anti-SSRF Block on Upstream Onboarding (<code>169.254.169.254</code>)</strong></summary>

```json
{ "status": 400, "title": "Upstream URL rejected by SsrfGuard", "detail": "Link-local metadata address 169.254.169.254 is prohibited." }
```

</details>

---

## License

Licensed under **[MIT](LICENSE)**. Valkey 8 runs under **BSD-3-Clause**.

<br />

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/footer-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/footer-light.svg" />
    <img alt="APIForge Footer" src="docs/footer-dark.svg" width="100%" />
  </picture>
  <br />
  <a href="#top"><sub>↑ Back to top</sub></a>
</div>
