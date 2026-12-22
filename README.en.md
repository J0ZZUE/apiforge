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
    <img src="https://img.shields.io/badge/Frontend%20Vitest-7%2F7%20passing-10B981?style=flat-square" alt="Frontend tests passing" />
    <img src="https://img.shields.io/badge/License-MIT-3B82F6?style=flat-square" alt="MIT License" />
  </p>

  <p>
    <a href="#purpose--vision"><strong>Purpose</strong></a> ·
    <a href="#use-cases"><strong>Use Cases</strong></a> ·
    <a href="#visual-tour"><strong>Visual Tour</strong></a> ·
    <a href="#real-test-evidence"><strong>Test Evidence</strong></a> ·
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

## Purpose & Vision

Managing multiple APIs often fragments across unmonitored gateways, stale OpenAPI docs, shared credentials, and accidental secret leaks in logs. **APIForge** unifies the full lifecycle on four pillars:

1. **Data Plane / Control Plane separation:** reactive Netty gateway (`gateway/`) decoupled from administrative APIs (`control-api/`) and asynchronous telemetry ingestion (`telemetry-worker/`).
2. **Verifiable multi-tenant isolation:** shared PostgreSQL 18 schema with `organization_id`, `ENABLE` + `FORCE ROW LEVEL SECURITY`, and least-privilege `apiforge_app` role (`NOBYPASSRLS`).
3. **Clean licensing & predictable latency:** **Valkey 8** (BSD-3-Clause, wire-compatible with Redis RESP2/RESP3) powers atomic Lua rate limiting, quotas, and instant Pub/Sub invalidation (`< 2 s`).
4. **Accessible, purposeful UI:** Dark-first console with Light mode, **WCAG 2.1 AA** contrast, tabular monospace metrics, `⌘K` Command Palette, Request Inspector Drawer, and distinct **Admin Console** and **Developer Portal** surfaces.

---

## Visual Tour

### Zero-Trust Sign In & Workspace Provisioning

<p align="center">
  <img src="docs/screenshots/auth-dark.png" alt="APIForge Sign In and Registration screen with demo quick access and security card" width="100%" />
</p>

### Request Inspector with Automatic Redaction & RFC 9457

<p align="center">
  <img src="docs/screenshots/inspector-dark.png" alt="APIForge Request Inspector Drawer showing redacted headers and RFC 9457 error detail" width="100%" />
</p>

Real Retina **`2x` (`1440x900`)** screenshots captured via **headless Microsoft Edge** against the production `web/` build (`SYNTHETIC DEMO DATA`):

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/services-dark.png" alt="Services and OpenAPI Diff view in APIForge" width="100%" />
      <br />
      <sub><strong>Services &amp; OpenAPI</strong> — Anti-SSRF validated registration, version lifecycle, and visual <code>v1 → v2</code> diff.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/keys-dark.png" alt="API Key management with one-time reveal in APIForge" width="100%" />
      <br />
      <sub><strong>Consumers &amp; Keys</strong> — One-time reveal <code>af_live_...</code> keys and instant revocation.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/portal-dark.png" alt="Developer Portal with API Playground in APIForge" width="100%" />
      <br />
      <sub><strong>Developer Portal</strong> — Published API catalog and controlled <em>API Playground</em> with <code>X-RateLimit-*</code> headers.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/overview-light.png" alt="APIForge Admin Console in light mode" width="100%" />
      <br />
      <sub><strong>Admin Console (Light Mode)</strong> — Calibrated WCAG 2.1 AA theme (<code>#F6F8FB</code>).</sub>
    </td>
  </tr>
</table>

---

## Real Test Evidence

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/tests-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/tests-light.svg" />
    <img alt="APIForge verified test evidence summary" src="docs/tests-dark.svg" width="100%" />
  </picture>
</p>

| Verification | Status | Evidence |
| :--- | :---: | :--- |
| **`shared-kernel` (JUnit 5)** | `PASSED` | `6/6` tests passing (`SecretRedactorTest`, `SsrfGuardTest`). |
| **`control-api` (JUnit 5)** | `PASSED` | `JwtServiceTest`, `RefreshTokenRotationTest`, `ApiKeyCryptoTest`, `OpenApiServiceTest`. |
| **`gateway` (JUnit 5)** | `PASSED` | `3/3` tests passing (`GatewayCacheServiceTest`, `ApiKeyAuthFilterTest`, `LuaScriptResourceTest`). |
| **`telemetry-worker` (JUnit 5)** | `PASSED` | `2/2` tests passing (`ApiHealthScoreCalculatorTest`, `TelemetryBatchProcessorTest`). |
| **Maven Reactor (`.\mvnw.cmd -B -o test`)** | `PASSED` | **`BUILD SUCCESS`** across all 5 modules (`37.7 s`, Java `25.0.3+9-LTS`). |
| **Frontend (`tsc --noEmit` + `vite build`)** | `PASSED` | `0` TypeScript errors; production bundle built (`8.76 s`). |
| **Frontend (`vitest --run`)** | `PASSED` | **`7/7`** tests passing (`App.test.tsx`). |
| **Live Docker / `k6` / Testcontainers** | `NOT RUN` | Compose, hardened Dockerfiles, K8s HPA, Terraform, and `k6` script ready; pending active Docker daemon. |

---

## Architecture

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/workflow-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/workflow-light.svg" />
    <img alt="APIForge 4-stage request workflow" src="docs/workflow-dark.svg" width="100%" />
  </picture>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/divider-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="docs/divider-light.svg" />
  <img alt="" src="docs/divider-dark.svg" width="100%" />
</picture>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/palette-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/palette-light.svg" />
    <img alt="APIForge design tokens" src="docs/palette-dark.svg" width="100%" />
  </picture>
</p>

---

## Local Development

```bash
cp .env.example .env
docker compose --profile core up -d

./mvnw -B test

cd web && npm install && npm run dev
```

See [`docs/en/user-guide/quickstart.md`](docs/en/user-guide/quickstart.md) and [`docs/en/deployment/operations-runbook.md`](docs/en/deployment/operations-runbook.md).

## License

MIT — see [LICENSE](LICENSE) and [SECURITY.md](SECURITY.md).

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
