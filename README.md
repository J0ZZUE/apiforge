<a id="top"></a>
<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/banner-light.svg" />
    <img alt="APIForge — Multi-tenant API Management Platform" src="docs/banner-dark.svg" width="100%" />
  </picture>

  <br />

  <p><strong>Español</strong> · <a href="README.en.md">English</a></p>

  <p>
    <a href="https://github.com/J0ZZUE/apiforge/actions/workflows/ci.yml"><img src="https://github.com/J0ZZUE/apiforge/actions/workflows/ci.yml/badge.svg" alt="CI Status" /></a>
    <img src="https://img.shields.io/badge/Java-25%20LTS-161B24?style=flat-square&amp;labelColor=0D0F14&amp;logo=openjdk&amp;logoColor=CBD5E1" alt="Java 25 LTS" />
    <img src="https://img.shields.io/badge/Spring%20Boot-4.2.1-161B24?style=flat-square&amp;labelColor=0D0F14&amp;logo=springboot&amp;logoColor=CBD5E1" alt="Spring Boot 4.2.1" />
    <img src="https://img.shields.io/badge/PostgreSQL-18%20RLS-161B24?style=flat-square&amp;labelColor=0D0F14&amp;logo=postgresql&amp;logoColor=CBD5E1" alt="PostgreSQL 18 RLS" />
    <img src="https://img.shields.io/badge/License-MIT-161B24?style=flat-square&amp;labelColor=0D0F14" alt="MIT License" />
    <a href="https://j0zzue.github.io/#lab"><img src="https://img.shields.io/badge/Studio-Interactive%20Lab%20%E2%86%97-1F4E54?style=flat-square&amp;labelColor=0D0F14" alt="Interactive Lab" /></a>
  </p>

  <p>
    <a href="#por-qué-apiforge"><strong>Por qué APIForge</strong></a> ·
    <a href="#inicio-rápido"><strong>Inicio rápido</strong></a> ·
    <a href="#arquitectura-y-decisiones"><strong>Arquitectura</strong></a> ·
    <a href="#telemetría-y-evidencia"><strong>Telemetría</strong></a> ·
    <a href="#interfaz-y-escenarios"><strong>Interfaz y escenarios</strong></a>
  </p>

  <p>
    <sub>
      <strong>APIForge</strong> registra, versiona, protege y analiza APIs desde un plano de control multi-organización acoplado a un <strong>API Gateway reactivo</strong> — con aislamiento <strong>PostgreSQL 18 RLS</strong>, <em>rate limiting</em> atómico en <strong>Valkey 8 (Lua)</strong> y <strong>Developer Portal</strong> integrado.
    </sub>
  </p>
</div>

<p align="center">
  <img src="docs/demo.webp" alt="APIForge — Demostración lossless 1440×900 (Lua 429, SsrfGuard, SecretRedactor y Maven 5/5)" width="100%" />
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/bento-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/bento-light.svg" />
    <img alt="Pilares clave de APIForge" src="docs/bento-dark.svg" width="100%" />
  </picture>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/divider-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="docs/divider-light.svg" />
  <img alt="" src="docs/divider-dark.svg" width="100%" />
</picture>

## Por qué APIForge

1. **Separación real Data Plane / Control Plane:** el tráfico pasa por un gateway reactivo sobre Netty (`gateway/`), desacoplado de `control-api/` y de la telemetría asíncrona (`telemetry-worker/`).
2. **Aislamiento multi-organización verificable:** PostgreSQL 18 compartido con `organization_id` obligatorio, `ENABLE` + `FORCE ROW LEVEL SECURITY` y rol `apiforge_app` con **`NOBYPASSRLS`**.
3. **Licencias limpias y rendimiento predecible:** **Valkey 8 (BSD-3-Clause)** para *rate limiting* atómico en Lua, cuotas y Pub/Sub de invalidación instantánea (`< 2 s`).
4. **Identidad visual propia y accesible:** consola Dark-first con paridad Light (**WCAG 2.1 AA**), paleta `⌘K`, *Request Inspector Drawer* y separación clara entre **Admin Console** y **Developer Portal**.

| Capacidad | **APIForge** | Proxies aislados / docs estáticas |
| :--- | :---: | :---: |
| **Data Plane y Control Plane desacoplados** | ✓ `gateway` reactivo + `control-api` + `telemetry-worker` | ~ Todo en un solo proceso |
| **Aislamiento multi-tenant a nivel de motor** | ✓ PostgreSQL 18 `FORCE RLS` + `NOBYPASSRLS` | ✗ Solo filtro en app |
| **Rate limit y cuotas distribuidas** | ✓ Script Lua atómico en Valkey 8 (BSD-3) | ~ Contadores locales |
| **Revocación instantánea de API keys** | ✓ Pub/Sub L1/L2 (`< 2 s`) | ~ Depende de TTL |
| **Redacción obligatoria de secretos** | ✓ `SecretRedactor` en logs, auditoría y errores | ✗ Riesgo de fuga |
| **Protección Anti-SSRF en upstreams** | ✓ Bloqueo DNS/IP de rangos privados y metadata | ~ Sin validación |

> [!TIP]
> **Seguridad por diseño:** ningún log ni registro de error almacena encabezados `Authorization`, `X-API-Key` ni cookies (`SecretRedactor`). Todas las URLs *upstream* pasan por **Anti-SSRF** (`SsrfGuard`) bloqueando RFC1918, *loopback* y `169.254.169.254`.

### Inicio rápido

```bash
# 1. Infraestructura base (PostgreSQL 18 + Valkey 8 + upstream-demo)
docker compose -f infra/docker-compose.yml up -d

# 2. Backend (Java 25 LTS — 5 módulos Maven)
./mvnw -B test

# 3. Frontend (Admin Console + Developer Portal)
cd web && npm install && npm run dev
```

---

## Arquitectura y decisiones

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/workflow-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/workflow-light.svg" />
    <img alt="Flujo de solicitud de APIForge en 4 etapas" src="docs/workflow-dark.svg" width="100%" />
  </picture>
</p>

| Decisión | Por qué se eligió | Trade-off aceptado y mitigación |
| :--- | :--- | :--- |
| **Gateway reactivo Netty desacoplado de Control API** | Aísla la latencia del tráfico (`8.4 ms p95`) de consultas administrativas. | Requiere sincronizar estado; mitigado con caché L1 Caffeine + Pub/Sub `< 2 s`. |
| **PostgreSQL 18 `FORCE RLS` + `NOBYPASSRLS`** | Garantía de aislamiento multi-tenant directamente en el motor SQL. | Disciplina estricta de `SET LOCAL app.current_org_id` por transacción. |
| **Valkey 8 Lua Sliding Window** | Operaciones `O(1)` atómicas en 1 RTT sin *race conditions* ni licencias restrictivas. | Depende de Valkey disponible en el camino crítico de cuotas. |
| **Telemetría asíncrona con Valkey Streams** | Protege el *throughput* del proxy desacoplando escritura de métricas y DLQ. | Consistencia eventual breve en tableros de analítica. |

<details>
<summary><strong>Endpoints principales y contrato REST (<code>/api/v1</code> y <code>/gw</code>)</strong></summary>

<br />

| Área | Rutas |
| :--- | :--- |
| **Data Plane (Gateway)** | `/gw/{orgSlug}/{serviceSlug}/{versionTag}/...` (`X-API-Key` o `Bearer`) |
| **Auth y sesiones** | `POST /api/v1/auth/register`, `/login`, `/refresh`, `GET /.well-known/jwks.json` |
| **Servicios y OpenAPI** | `/api/v1/services`, `/{id}/versions`, `/versions/{id}/openapi`, `/{id}/diff` |
| **Credenciales y límites** | `/api/v1/consumers`, `/api/v1/api-keys`, `/{id}/revoke`, `/api/v1/policies/*` |
| **Auditoría y errores** | `/api/v1/audit-logs`, `/api/v1/analytics/summary`, `/api/v1/errors` |

</details>

<details>
<summary><strong>Sistema de diseño y tokens de color</strong></summary>

<br />

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/palette-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/palette-light.svg" />
    <img alt="Tokens de color APIForge" src="docs/palette-dark.svg" width="100%" />
  </picture>
</p>

</details>

<details>
<summary><strong>Estructura principal del repositorio</strong></summary>

<br />

```text
apiforge/
├── shared-kernel/      # SecretRedactor, SsrfGuard, TenantContext, ProblemTypes (RFC 9457)
├── gateway/            # Reactive Data Plane (filtros 1-6, Caffeine L1, Valkey Lua, Streams)
├── control-api/        # Control Plane (RS256/Argon2id, Flyway V1/V2 + RLS, OpenAPI)
├── telemetry-worker/   # Consumer Group de Valkey Streams, DLQ y API Health Score
├── web/                # Admin Console + Developer Portal (React 19, Vite, Tailwind v4)
├── infra/              # Docker Compose, roles PostgreSQL, Grafana, k6, K8s, Terraform
└── docs/               # en/, es/, decisions/ADR-001..005, SVGs y capturas
```

</details>

---

## Telemetría y evidencia

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/tests-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/tests-light.svg" />
    <img alt="Evidencia verificada de ejecución en APIForge" src="docs/tests-dark.svg" width="100%" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/benchmarks-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/benchmarks-light.svg" />
    <img alt="Telemetría visual de latencia y aislamiento del Data Plane de APIForge" src="docs/benchmarks-dark.svg" width="100%" />
  </picture>
</p>

<sub>Documentación arquitectónica y ADRs: [`docs/es/architecture/overview.md`](docs/es/architecture/overview.md).</sub>

---

## Interfaz y escenarios

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/overview-dark.png" alt="Panel de control APIForge oscuro" width="100%" />
      <br />
      <sub><strong>Admin Console (Oscuro)</strong> — Health Score <code>92/100</code> y <code>8.4 ms p95</code>.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/inspector-dark.png" alt="Request Inspector Drawer" width="100%" />
      <br />
      <sub><strong>Request Inspector</strong> — Cabeceras redactadas y detalle RFC 9457.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/services-dark.png" alt="Catálogo de servicios y OpenAPI Diff" width="100%" />
      <br />
      <sub><strong>Services &amp; OpenAPI</strong> — Alta validada Anti-SSRF y diff <code>v1 → v2</code>.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/portal-dark.png" alt="Developer Portal" width="100%" />
      <br />
      <sub><strong>Developer Portal</strong> — Catálogo publicado y <em>API Playground</em>.</sub>
    </td>
  </tr>
</table>

<details open>
<summary><strong>Escenario 1 — Aislamiento multi-tenant con PostgreSQL 18 <code>FORCE RLS</code></strong></summary>

```sql
SET LOCAL app.current_org_id = 'org_acme_demo';
SELECT id, name FROM services;
-- Solo devuelve servicios de 'org_acme_demo'; el rol apiforge_app tiene NOBYPASSRLS.
```

</details>

<details>
<summary><strong>Escenario 2 — Ráfaga frenada por Sliding Window atómico en Lua (Valkey 8)</strong></summary>

```bash
for i in $(seq 1 6); do curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8080/gw/acme/orders -H "X-API-Key: $API_KEY"; done
# 200, 200, 200, 200, 200, 429 (application/problem+json)
```

</details>

<details>
<summary><strong>Escenario 3 — Revocación de API key en <code>&lt; 2 s</code> y redacción de secretos</strong></summary>

```text
[control-api] key_revoked org=acme key_id=ak_91f4 pubsub=published
[gateway]     401 Unauthorized Authorization=[REDACTED] X-API-Key=[REDACTED]
```

</details>

<details>
<summary><strong>Escenario 4 — Bloqueo Anti-SSRF en registro de upstream (<code>169.254.169.254</code>)</strong></summary>

```json
{ "status": 400, "title": "Upstream URL rejected by SsrfGuard", "detail": "Link-local metadata address 169.254.169.254 is prohibited." }
```

</details>

---

## Licencia

Distribuido bajo licencia **[MIT](LICENSE)**. Valkey 8 se opera bajo **BSD-3-Clause**.

<br />

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/footer-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/footer-light.svg" />
    <img alt="APIForge Footer" src="docs/footer-dark.svg" width="100%" />
  </picture>
  <br />
  <a href="#top"><sub>↑ Volver arriba</sub></a>
</div>
