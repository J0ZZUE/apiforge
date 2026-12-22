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
    <img src="https://img.shields.io/badge/Java-25%20LTS-007396?style=flat-square&logo=openjdk&logoColor=white" alt="Java 25 LTS" />
    <img src="https://img.shields.io/badge/Spring%20Boot-4.2.1-6DB33F?style=flat-square&logo=springboot&logoColor=white" alt="Spring Boot 4.2.1" />
    <img src="https://img.shields.io/badge/Spring%20Cloud-2026.0.0-6DB33F?style=flat-square&logo=spring&logoColor=white" alt="Spring Cloud 2026.0.0" />
    <img src="https://img.shields.io/badge/PostgreSQL-18%20RLS-336791?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 18 RLS" />
    <img src="https://img.shields.io/badge/Valkey-8%20(BSD--3)-38BDF8?style=flat-square" alt="Valkey 8 BSD-3" />
    <img src="https://img.shields.io/badge/React-19-2563EB?style=flat-square&logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/Backend%20Tests-11%2F11%20passing-10B981?style=flat-square" alt="Backend tests passing" />
    <img src="https://img.shields.io/badge/Frontend%20Vitest-5%2F5%20passing-10B981?style=flat-square" alt="Frontend tests passing" />
    <img src="https://img.shields.io/badge/License-MIT-3B82F6?style=flat-square" alt="MIT License" />
  </p>

  <p>
    <a href="#purpose--vision"><strong>Purpose</strong></a> ·
    <a href="#use-cases"><strong>Use Cases</strong></a> ·
    <a href="#comparison"><strong>Comparison</strong></a> ·
    <a href="#real-test-evidence"><strong>Test Evidence</strong></a> ·
    <a href="#modules--capabilities"><strong>Modules</strong></a> ·
    <a href="#architecture"><strong>Architecture</strong></a> ·
    <a href="#local-development"><strong>Quickstart</strong></a>
  </p>

  <p align="center">
    <sub>
      <strong>APIForge</strong> registers, versions, protects, documents, and analyzes APIs from a multi-tenant control plane paired with a <strong>reactive API Gateway</strong> — featuring <strong>PostgreSQL 18 RLS</strong>, atomic <strong>Valkey 8 Lua</strong> rate limiting, mandatory secret redaction, and an integrated <strong>Developer Portal</strong>.
    </sub>
  </p>
</div>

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

## Purpose & Vision

Managing multiple APIs often fragments across unmonitored gateways, stale OpenAPI docs, shared credentials, and accidental secret leaks in logs. **APIForge** unifies the full lifecycle on four pillars:

1. **Data Plane / Control Plane separation:** reactive Netty gateway (`gateway/`) decoupled from administrative APIs (`control-api/`) and asynchronous telemetry ingestion (`telemetry-worker/`).
2. **Verifiable multi-tenant isolation:** shared PostgreSQL 18 schema with `organization_id`, `ENABLE` + `FORCE ROW LEVEL SECURITY`, and least-privilege `apiforge_app` role (`NOBYPASSRLS`).
3. **Clean licensing & predictable latency:** **Valkey 8** (BSD-3-Clause, wire-compatible with Redis RESP2/RESP3) powers atomic Lua rate limiting, quotas, and instant Pub/Sub invalidation (`< 2 s`).
4. **Accessible, purposeful UI:** Dark-first console with Light mode, **WCAG 2.1 AA** contrast, tabular monospace metrics, `⌘K` Command Palette, Request Inspector Drawer, and distinct **Admin Console** and **Developer Portal** surfaces.

---

## Use Cases

- **Platform Engineering:** register services, manage versions (`DRAFT` → `PUBLISHED` → `DEPRECATED` → `RETIRED`), import OpenAPI 3.0/3.1 specs, and inspect version diffs.
- **Security & AppSec:** issue one-time-reveal API keys (`HMAC-SHA256`), revoke instantly via Pub/Sub, enforce quotas, and audit sensitive actions with zero secret leaks.
- **Observability & SRE:** track `p95` latency, `4xx/429/5xx` rates, and the deterministic **API Health Score** (35% Design · 35% Security · 30% Performance).
- **API Consumers:** browse published APIs in the **Developer Portal**, run controlled tests in the **API Playground**, and check active credentials and quotas.

---

## Real Test Evidence

| Verification | Status | Evidence |
| :--- | :---: | :--- |
| **Maven Reactor (`.\mvnw.cmd -B -o test`)** | `PASSED` | **`BUILD SUCCESS`** across all 5 modules (`37.7 s`, Java 25 LTS). |
| **`shared-kernel` (JUnit 5)** | `PASSED` | `6/6` tests passing (`SecretRedactorTest`, `SsrfGuardTest`). |
| **`gateway` (JUnit 5)** | `PASSED` | `3/3` tests passing (`GatewayCacheServiceTest`, `ApiKeyAuthFilterTest`, `LuaScriptResourceTest`). |
| **`telemetry-worker` (JUnit 5)** | `PASSED` | `2/2` tests passing (`ApiHealthScoreCalculatorTest`, `TelemetryBatchProcessorTest`). |
| **Frontend (`tsc --noEmit` + `vite build`)** | `PASSED` | `0` TypeScript errors; production bundle built (`8.76 s`). |
| **Frontend (`vitest --run`)** | `PASSED` | **`5/5`** tests passing (`App.test.tsx`). |
| **Live Docker / `k6` / Testcontainers** | `NOT RUN` | Compose, hardened Dockerfiles, K8s HPA, Terraform, and `k6` script ready; pending active Docker daemon. |

---

## Architecture

```mermaid
flowchart TD
    Consumers["API Consumers"] --> Gateway["Reactive API Gateway (Netty)"]
    Gateway --> Auth["Auth & Scope Check"]
    Auth --> RateLimit["Lua Rate Limit & Quota"]
    RateLimit --> Ssrf["Anti-SSRF Guard & Routing"]
    Ssrf --> Upstreams["Upstream APIs"]

    Auth -.-> Valkey["Valkey 8 (L2 + Lua + Pub/Sub + Streams)"]
    RateLimit -.-> Valkey
    Gateway -.->|"Async redacted telemetry"| Valkey
    Valkey --> Worker["Telemetry Worker (DLQ)"]
    Worker --> Postgres["PostgreSQL 18 (FORCE RLS)"]

    AdminUI["React 19 Admin Console"] --> ControlAPI["Spring Boot Control API"]
    PortalUI["React 19 Developer Portal"] --> ControlAPI
    ControlAPI --> Postgres
    ControlAPI -.->|"Invalidation Events"| Valkey
```

---

## Local Development

```bash
cp .env.example .env
docker compose --profile core up -d

./mvnw -B test

cd web && npm install && npm run dev
```

See [`docs/en/user-guide/quickstart.md`](docs/en/user-guide/quickstart.md) and [`docs/en/deployment/operations-runbook.md`](docs/en/deployment/operations-runbook.md).

<div align="right"><a href="#top">↑ Back to top</a></div>
