<a id="top"></a>
<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/banner-light.svg" />
    <img alt="APIForge — Multi-tenant API Management Platform" src="docs/banner-dark.svg" width="100%" />
  </picture>

  <br />

  <p>
    <a href="README.md">Español</a> · <strong>English</strong>
  </p>

  <p>
    <a href="https://github.com/J0ZZUE/apiforge/actions/workflows/ci.yml"><img src="https://github.com/J0ZZUE/apiforge/actions/workflows/ci.yml/badge.svg" alt="CI Status" /></a>
    <img src="https://img.shields.io/badge/Java-25%20LTS-007396?style=flat-square&logo=openjdk&logoColor=white" alt="Java 25 LTS" />
    <img src="https://img.shields.io/badge/Spring%20Boot-4.2.1-6DB33F?style=flat-square&logo=springboot&logoColor=white" alt="Spring Boot 4.2.1" />
    <img src="https://img.shields.io/badge/PostgreSQL-18%20RLS-336791?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 18 RLS" />
    <img src="https://img.shields.io/badge/Valkey-8%20(BSD--3)-38BDF8?style=flat-square" alt="Valkey 8 BSD-3" />
    <img src="https://img.shields.io/badge/License-MIT-3B82F6?style=flat-square" alt="MIT License" />
  </p>

  <p>
    <a href="#data-plane--control-plane-architecture"><strong>Architecture</strong></a> ·
    <a href="#visual-tour"><strong>Visual Tour</strong></a> ·
    <a href="#automated-tests-and-infrastructure"><strong>Tests</strong></a> ·
    <a href="#modules-and-technical-reference"><strong>Modules</strong></a> ·
    <a href="#quick-start"><strong>Quick Start</strong></a>
  </p>

  <p align="center">
    <sub>
      <strong>APIForge</strong> registers, versions, protects, documents, and analyzes APIs from a multi-tenant control plane paired with a <strong>reactive API Gateway</strong> — featuring <strong>PostgreSQL 18 RLS</strong>, atomic <strong>Valkey 8 Lua</strong> rate limiting, mandatory secret redaction, and an integrated <strong>Developer Portal</strong>.
    </sub>
  </p>
</div>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/overview-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/overview-light.png" />
    <img alt="APIForge Admin Console overview" src="docs/screenshots/overview-dark.png" width="100%" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/bento-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/bento-light.svg" />
    <img alt="Core pillars of APIForge" src="docs/bento-dark.svg" width="100%" />
  </picture>
</p>

<br />
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/divider-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="docs/divider-light.svg" />
  <img alt="" src="docs/divider-dark.svg" width="100%" />
</picture>

## Data Plane / Control Plane Architecture

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/workflow-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/workflow-light.svg" />
    <img alt="APIForge 4-stage request workflow" src="docs/workflow-dark.svg" width="100%" />
  </picture>
</p>

1. **True Data Plane / Control Plane separation:** consumer traffic flows through a reactive Netty gateway (`gateway/`), decoupled from administrative operations (`control-api/`) and asynchronous telemetry ingestion (`telemetry-worker/`).
2. **Verifiable multi-tenant isolation:** shared PostgreSQL 18 schema with mandatory `organization_id`, `ENABLE` + `FORCE ROW LEVEL SECURITY`, and runtime role `apiforge_app` with **`NOBYPASSRLS`**.
3. **Clean licensing & predictable latency:** **Valkey 8 (BSD-3-Clause)** powers atomic Lua rate limiting, quotas, and instant Pub/Sub key revocation (`< 2 s`).
4. **Accessible, cohesive UI:** Dark-first console with calibrated Light mode parity (**WCAG 2.1 AA**), tabular monospace metrics, `⌘K` palette, *Request Inspector Drawer*, and clear split between **Admin Console** and **Developer Portal**.

> [!TIP]
> **Security by design:** logs and error records never store `Authorization`, `X-API-Key`, cookies, or sensitive values (`SecretRedactor`). All upstream URLs enforce **Anti-SSRF** validation (`SsrfGuard`), blocking private ranges, loopback, and cloud metadata (`169.254.169.254`).

| Capability | **APIForge** | Isolated proxies / static docs |
| :--- | :---: | :---: |
| **Decoupled Data &amp; Control Planes** | ✓ Reactive `gateway` + `control-api` + `telemetry-worker` | ~ Coupled single process |
| **Engine-level multi-tenant isolation** | ✓ PostgreSQL 18 `FORCE RLS` + `NOBYPASSRLS` | ✗ Application-only filters |
| **Distributed rate limiting &amp; quotas** | ✓ Atomic Lua script on Valkey 8 (BSD-3) | ~ Local in-memory counters |
| **Instant API key revocation** | ✓ Pub/Sub L1/L2 (`< 2 s`) | ~ Waits for cache TTL |
| **Mandatory secret redaction** | ✓ `SecretRedactor` in logs, audit &amp; errors | ✗ Leak risk in stack traces |
| **Anti-SSRF upstream protection** | ✓ Blocks private RFC1918 &amp; metadata IPs | ~ Unchecked upstream URLs |
| **Standardized errors** | ✓ **RFC 9457** (`application/problem+json`) | ~ Ad-hoc payloads |

---

## Visual Tour

<p align="center">
  <img src="docs/demo.webp" alt="APIForge 24-bit live test walkthrough (Valkey Lua 429, SsrfGuard, SecretRedactor)" width="100%" />
</p>

### Zero-Trust Sign-In & Security from the First Pixel

<p align="center">
  <img src="docs/screenshots/auth-dark.png" alt="APIForge Login and Register screen with strength meter, demo quick access and isolation highlights" width="100%" />
</p>

### Request Inspector with Automatic Redaction & RFC 9457

<p align="center">
  <img src="docs/screenshots/inspector-dark.png" alt="APIForge Request Inspector Drawer showing redacted headers and RFC 9457 detail" width="100%" />
</p>

**Retina `2×` (`2880×1800`)** captures against the production build of `web/` with demo sandbox data:

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/services-dark.png" alt="APIForge Services catalog, Anti-SSRF validation and OpenAPI Diff" width="100%" />
      <br />
      <sub><strong>Services &amp; OpenAPI</strong> — SSRF-validated onboarding, version lifecycle &amp; visual <code>v1 → v2</code> diff.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/keys-dark.png" alt="APIForge API Keys management with one-time reveal and revocation" width="100%" />
      <br />
      <sub><strong>Consumers &amp; Keys</strong> — One-time reveal <code>af_live_...</code> keys and instant revocation.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/portal-dark.png" alt="APIForge Developer Portal with live API Playground" width="100%" />
      <br />
      <sub><strong>Developer Portal</strong> — Published API catalog and <em>API Playground</em> displaying <code>X-RateLimit-*</code> headers.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/overview-light.png" alt="APIForge Admin Console in light mode" width="100%" />
      <br />
      <sub><strong>Admin Console (Light Mode)</strong> — Calibrated WCAG 2.1 AA theme (<code>#F4F6FA</code>), not an automatic invert.</sub>
    </td>
  </tr>
</table>

---

## Automated Tests and Infrastructure

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/benchmarks-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/benchmarks-light.svg" />
    <img alt="APIForge Data Plane latency overhead and multi-tenant isolation telemetry" src="docs/benchmarks-dark.svg" width="100%" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/tests-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/tests-light.svg" />
    <img alt="Visual summary of verified test suites in APIForge" src="docs/tests-dark.svg" width="100%" />
  </picture>
</p>

| Suite / Verification | Status | Verified Evidence |
| :--- | :---: | :--- |
| **`shared-kernel` (JUnit 5)** | `PASSED` | `SecretRedactorTest` (2) + `SsrfGuardTest` (4) — **6/6** passing (`4.9 s`). |
| **`control-api` (JUnit 5)** | `PASSED` | `JwtServiceTest`, `RefreshTokenRotationTest`, `ApiKeyCryptoTest`, `OpenApiServiceTest` (`13.1 s`). |
| **`gateway` (JUnit 5)** | `PASSED` | `GatewayCacheServiceTest`, `ApiKeyAuthFilterTest`, `LuaScriptResourceTest` — **3/3** passing (`11.2 s`). |
| **`telemetry-worker` (JUnit 5)** | `PASSED` | `ApiHealthScoreCalculatorTest`, `TelemetryBatchProcessorTest` — **2/2** passing (`6.9 s`). |
| **Maven Reactor (`.\mvnw.cmd -B -o test`)** | `PASSED` | **`BUILD SUCCESS`** across all 5 modules (`37.7 s`, Java `25.0.3+9-LTS`). |
| **Frontend (`tsc --noEmit` + `vite build`)** | `PASSED` | `0` TypeScript errors; production bundle built cleanly. |
| **Frontend (`vitest --run`)** | `PASSED` | **7/7** tests passing (`App.test.tsx`). |

> [!NOTE]
> **Included Infrastructure-as-Code (`infra/`):** Docker Compose profiles (`core` &amp; `observability`), non-root Dockerfiles, Grafana dashboards, **`k6`** load test scripts, Kubernetes HPA manifests, and Terraform modules ready for deployment.

---

## Architectural Design Trade-offs

| Decision | Why It Was Chosen | Accepted Trade-off & Mitigation |
| :--- | :--- | :--- |
| **Data Plane (reactive Netty) / Control Plane (Spring Boot) split** | Keeps gateway overhead at **`8.4 ms p95`** isolated from admin traffic. | Requires coordinated key invalidation; solved with Valkey Pub/Sub in `< 2 s`. |
| **PostgreSQL 18 `FORCE RLS` + `NOBYPASSRLS` role** ([`ADRs`](docs/decisions/)) | Strict multi-tenant isolation enforced inside SQL with unified migrations. | Every transaction requires org context; guaranteed by session guards and tests. |
| **Atomic Sliding Window in Lua on Valkey 8** | Distributed rate limiting with zero race conditions across gateway replicas. | Adds one local network hop per request; absorbed within `8.4 ms p95`. |
| **Async telemetry via Valkey Streams (`telemetry-worker`)** | Protects throughput under bursts without coupling analytics writes to proxy. | Brief eventual consistency of a few seconds on metrics dashboards. |

---

## Modules and Technical Reference

1. **Service Registry** with Anti-SSRF validation and public/private visibility.
2. **Endpoint Management** synced from OpenAPI contracts.
3. **OpenAPI 3.0/3.1 Docs** (`2 MB` limit, remote `$ref` blocked) and visual version **diff**.
4. **Versioning** lifecycle (`DRAFT` → `PUBLISHED` → `DEPRECATED` → `RETIRED`).
5. **API Keys** (`af_live_<prefix>_<secret>`), `HMAC-SHA256` hashing, one-time reveal, and instant revoke.
6. **Quotas &amp; Limits** per consumer or plan.
7. **Distributed Rate Limiting** via atomic Lua *Sliding Window Counter* (**Valkey 8**).
8. **Access Control** with multi-tenant RBAC and per-key scope checks.
9. **Request Analytics** &amp; **API Health Score** (`35/35/30`, grades `A–F`).
10. **Consumer Management** and quota usage tracking.
11. **Error Registry** (RFC 9457) with `X-Request-Id` and mandatory redaction.
12. **Developer Portal** with published catalog and interactive **API Playground**.

<details>
<summary><strong>Core REST &amp; Gateway Contract (<code>/api/v1</code> &amp; <code>/gw</code>)</strong></summary>

<br />

| Area | Routes |
| :--- | :--- |
| **Data Plane (Gateway)** | `/gw/{orgSlug}/{serviceSlug}/{versionTag}/...` (secured by `X-API-Key` or `Bearer`) |
| **Auth &amp; sessions** | `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `GET /.well-known/jwks.json` |
| **Services &amp; OpenAPI** | `/api/v1/services`, `/api/v1/services/{id}/versions`, `/api/v1/versions/{id}/openapi`, `/api/v1/services/{id}/diff` |
| **Keys &amp; policies** | `/api/v1/consumers`, `/api/v1/api-keys`, `/api/v1/api-keys/{id}/revoke`, `/api/v1/policies/*` |
| **Audit &amp; errors** | `/api/v1/audit-logs`, `/api/v1/analytics/summary`, `/api/v1/errors` |

</details>

<details>
<summary><strong>Keyboard Shortcuts &amp; UX Highlights</strong></summary>

<br />

| Feature | Detail |
| :--- | :--- |
| **`Ctrl + K` / `Cmd + K`** | Opens the command palette to jump between views, Developer Portal, or toggle theme |
| **Request Inspector Drawer** | Inspects requests and RFC 9457 errors laterally without losing context |
| **Real-time Anti-SSRF** | Immediate URL validation during onboarding (`localhost`, `127.0.0.1`, RFC1918, `169.254.169.254`) |
| **Accessibility** | **WCAG 2.1 AA**, visible focus rings, `prefers-reduced-motion` &amp; real Dark/Light themes |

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
└── docs/               # en/, es/, decisions/ADR-001..005, SVGs, social-preview & screenshots
```

</details>

---

## Real-World Usage Scenarios

<details open>
<summary><strong>Scenario 1 — Multi-tenant isolation enforced by PostgreSQL 18 <code>FORCE RLS</code></strong></summary>

```sql
SET LOCAL app.current_org_id = 'org_acme_demo';
SELECT id, name FROM services;
-- Returns only 'org_acme_demo' rows; runtime role apiforge_app has NOBYPASSRLS.
```

</details>

<details>
<summary><strong>Scenario 2 — Burst stopped by atomic Valkey 8 Lua rate limit (<code>429 RFC 9457</code>)</strong></summary>

```text
req #1..#5 -> 200 OK (8.4 ms p95)
req #6     -> 429 Too Many Requests (application/problem+json, X-RateLimit-Remaining: 0)
```

</details>

<details>
<summary><strong>Scenario 3 — Compromised API key revocation (<code>&lt; 2 s</code>) & <code>SecretRedactor</code></strong></summary>

```text
[control-api] key_revoked org=acme key_id=ak_91f4 pubsub=published
[gateway]     401 Unauthorized Authorization=[REDACTED] X-API-Key=[REDACTED]
```

</details>

<details>
<summary><strong>Scenario 4 — Anti-SSRF block on cloud metadata endpoint (<code>169.254.169.254</code>)</strong></summary>

```json
{"type":"https://apiforge.local/errors/ssrf-blocked","title":"Upstream URL rejected by SsrfGuard","status":400,"detail":"Link-local metadata address 169.254.169.254 is prohibited."}
```

</details>

---

## Quick Start

```bash
# 1. Core infrastructure (PostgreSQL 18 + Valkey 8 + upstream-demo)
cp .env.example .env
docker compose --profile core up -d

# 2. Backend (Java 25 LTS — 5 modules)
./mvnw -B test

# 3. Frontend (Admin Console + Developer Portal)
cd web
npm install
npm run dev
```

See [`docs/en/user-guide/quickstart.md`](docs/en/user-guide/quickstart.md) and the operations runbook at [`docs/en/deployment/operations-runbook.md`](docs/en/deployment/operations-runbook.md).

## License

Licensed under **MIT**. See [LICENSE](LICENSE), [CONTRIBUTING.md](CONTRIBUTING.md), and [SECURITY.md](SECURITY.md).

<br />

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/footer-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/footer-light.svg" />
    <img alt="APIForge — Secure API Governance by Design" src="docs/footer-dark.svg" width="100%" />
  </picture>
  <br />
  <a href="#top"><sub>↑ Back to top</sub></a>
</div>
