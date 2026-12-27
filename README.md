<a id="top"></a>
<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/banner-light.svg" />
    <img alt="APIForge — Multi-tenant API Management Platform" src="docs/banner-dark.svg" width="100%" />
  </picture>

  <br />

  <p>
    <strong>Español</strong> · <a href="README.en.md">English</a>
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
    <a href="#arquitectura-data-plane--control-plane"><strong>Arquitectura</strong></a> ·
    <a href="#recorrido-visual"><strong>Recorrido visual</strong></a> ·
    <a href="#pruebas-automatizadas-e-infraestructura"><strong>Pruebas</strong></a> ·
    <a href="#módulos-y-referencia-técnica"><strong>Módulos</strong></a> ·
    <a href="#inicio-rápido"><strong>Inicio rápido</strong></a>
  </p>

  <p align="center">
    <sub>
      <strong>APIForge</strong> permite registrar, versionar, proteger, documentar y analizar APIs desde un plano de control multi-organización acoplado a un <strong>API Gateway reactivo</strong> — con aislamiento <strong>PostgreSQL 18 RLS</strong>, <em>rate limiting</em> atómico en <strong>Valkey 8 (Lua)</strong>, redacción automática de secretos y <strong>Developer Portal</strong> integrado.
    </sub>
  </p>
</div>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/overview-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/overview-light.png" />
    <img alt="Panel de control de APIForge — Admin Console" src="docs/screenshots/overview-dark.png" width="100%" />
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

## Arquitectura Data Plane / Control Plane

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/workflow-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/workflow-light.svg" />
    <img alt="Flujo de solicitud de APIForge en 4 etapas" src="docs/workflow-dark.svg" width="100%" />
  </picture>
</p>

1. **Separación real Data Plane / Control Plane:** el tráfico de consumidores pasa por un gateway reactivo sobre Netty (`gateway/`), completamente desacoplado de las consultas administrativas (`control-api/`) y de la ingesta asíncrona de métricas (`telemetry-worker/`).
2. **Aislamiento multi-organización verificable:** base de datos PostgreSQL 18 compartida con `organization_id` obligatorio, `ENABLE` + `FORCE ROW LEVEL SECURITY` y rol de ejecución `apiforge_app` con **`NOBYPASSRLS`**.
3. **Licencias limpias y rendimiento predecible:** adopción de **Valkey 8 (BSD-3-Clause)** para *rate limiting* atómico en Lua, cuotas y Pub/Sub de invalidación instantánea (`< 2 s`).
4. **Identidad visual propia y accesible:** consola Dark-first con paridad Light mode (**WCAG 2.1 AA**), tipografía monoespaciada tabular, paleta `⌘K`, *Request Inspector Drawer* y separación clara entre **Admin Console** y **Developer Portal**.

> [!TIP]
> **Seguridad por diseño:** ningún log ni registro de error almacena encabezados `Authorization`, `X-API-Key`, cookies ni claves sensibles (`SecretRedactor`). Todas las URLs *upstream* pasan por validación **Anti-SSRF** (`SsrfGuard`) bloqueando rangos privados, *loopback* y metadata cloud (`169.254.169.254`).

| Capacidad | **APIForge** | Proxies aislados / docs estáticas |
| :--- | :---: | :---: |
| **Data Plane y Control Plane desacoplados** | ✓ `gateway` reactivo + `control-api` + `telemetry-worker` | ~ Todo acoplado en un solo proceso |
| **Aislamiento multi-tenant a nivel de motor** | ✓ PostgreSQL 18 `FORCE RLS` + `NOBYPASSRLS` | ✗ Solo filtro en aplicación |
| **Rate limit y cuotas distribuidas** | ✓ Script Lua atómico en Valkey 8 (BSD-3) | ~ Contadores en memoria local |
| **Revocación instantánea de API keys** | ✓ Pub/Sub L1/L2 (`< 2 s`) | ~ Depende de expiración de caché |
| **Redacción obligatoria de secretos** | ✓ `SecretRedactor` en logs, auditoría y errores | ✗ Riesgo de fuga en trazas |
| **Protección Anti-SSRF en upstreams** | ✓ Bloqueo DNS/IP de rangos privados y metadata | ~ Sin validación de destino |
| **Errores estandarizados** | ✓ **RFC 9457** (`application/problem+json`) | ~ Mensajes heterogéneos |

---

## Recorrido visual

<p align="center">
  <img src="docs/demo.webp" alt="Demostración en vivo 24-bit de APIForge ejecutando pruebas reales (Lua 429, SsrfGuard, SecretRedactor)" width="100%" />
</p>

### Acceso Zero-Trust y seguridad desde el primer píxel

<p align="center">
  <img src="docs/screenshots/auth-dark.png" alt="Pantalla de Login y Registro de APIForge con medidor de fortaleza, acceso rápido demo y tarjeta de aislamiento" width="100%" />
</p>

### Request Inspector con redacción automática y RFC 9457

<p align="center">
  <img src="docs/screenshots/inspector-dark.png" alt="Request Inspector Drawer en APIForge mostrando cabeceras redactadas y detalle RFC 9457" width="100%" />
</p>

Capturas reales **Retina `2×` (`2880×1800`)** sobre el build de producción de `web/` con datos sintéticos de demostración:

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/services-dark.png" alt="Catálogo de servicios, validación Anti-SSRF y OpenAPI Diff en APIForge" width="100%" />
      <br />
      <sub><strong>Services &amp; OpenAPI</strong> — Alta validada contra SSRF, ciclo de vida por versión y <em>diff</em> visual <code>v1 → v2</code>.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/keys-dark.png" alt="Gestión de API Keys con revelado único y revocación en APIForge" width="100%" />
      <br />
      <sub><strong>Consumers &amp; Keys</strong> — Revelado único (<em>one-time reveal</em>) <code>af_live_...</code> y revocación inmediata.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/portal-dark.png" alt="Developer Portal con API Playground en APIForge" width="100%" />
      <br />
      <sub><strong>Developer Portal</strong> — Catálogo filtrado a versiones publicadas y <em>API Playground</em> con cabeceras <code>X-RateLimit-*</code>.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/overview-light.png" alt="Panel de control de APIForge en modo claro" width="100%" />
      <br />
      <sub><strong>Admin Console (Modo Claro)</strong> — Tema calibrado WCAG 2.1 AA (<code>#F4F6FA</code>), no una inversión automática.</sub>
    </td>
  </tr>
</table>

---

## Pruebas automatizadas e infraestructura

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/benchmarks-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/benchmarks-light.svg" />
    <img alt="Telemetría visual de latencia y aislamiento del Data Plane de APIForge" src="docs/benchmarks-dark.svg" width="100%" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/tests-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/tests-light.svg" />
    <img alt="Resumen visual de pruebas reales verificadas en APIForge" src="docs/tests-dark.svg" width="100%" />
  </picture>
</p>

| Suite / Verificación | Estado | Evidencia verificada |
| :--- | :---: | :--- |
| **`shared-kernel` (JUnit 5)** | `PASÓ` | `SecretRedactorTest` (2) + `SsrfGuardTest` (4) — **6/6** tests en verde (`4.9 s`). |
| **`control-api` (JUnit 5)** | `PASÓ` | `JwtServiceTest`, `RefreshTokenRotationTest`, `ApiKeyCryptoTest`, `OpenApiServiceTest` (`13.1 s`). |
| **`gateway` (JUnit 5)** | `PASÓ` | `GatewayCacheServiceTest`, `ApiKeyAuthFilterTest`, `LuaScriptResourceTest` — **3/3** tests en verde (`11.2 s`). |
| **`telemetry-worker` (JUnit 5)** | `PASÓ` | `ApiHealthScoreCalculatorTest`, `TelemetryBatchProcessorTest` — **2/2** tests en verde (`6.9 s`). |
| **Reactor Maven (`.\mvnw.cmd -B -o test`)** | `PASÓ` | **`BUILD SUCCESS`** en los 5 módulos (`37.7 s`, Java `25.0.3+9-LTS`). |
| **Frontend (`tsc --noEmit` + `vite build`)** | `PASÓ` | `0` errores TypeScript; bundle de producción compilado limpiamente. |
| **Frontend (`vitest --run`)** | `PASÓ` | **7/7** tests en verde (`App.test.tsx`). |

> [!NOTE]
> **Infraestructura como código incluida (`infra/`):** perfiles Docker Compose (`core` y `observability`), Dockerfiles *non-root*, dashboards de Grafana, pruebas de carga **`k6`**, manifiestos Kubernetes con HPA y módulos Terraform listos para despliegue.

---

## Decisiones de diseño y trade-offs

| Decisión | Por qué se eligió | Trade-off aceptado y mitigación |
| :--- | :--- | :--- |
| **Separación Data Plane (Netty reactivo) / Control Plane (Spring Boot)** | Mantiene el overhead del gateway en **`8.4 ms p95`** aislado del tráfico administrativo. | Requiere invalidación coordinada de claves; resuelto con Valkey Pub/Sub en `< 2 s`. |
| **PostgreSQL 18 `FORCE RLS` + rol `NOBYPASSRLS`** ([`ADRs`](docs/decisions/)) | Aislamiento estricto multi-tenant en el motor SQL con migraciones únicas. | Cada transacción exige contexto de organización; garantizado por guardas de sesión y tests. |
| **Sliding Window atómico en Lua sobre Valkey 8** | Rate limiting distribuido sin *race conditions* entre réplicas del gateway. | Suma un salto de red local por petición; absorbido dentro del presupuesto de `8.4 ms p95`. |
| **Telemetría asíncrona vía Valkey Streams (`telemetry-worker`)** | Protege el throughput bajo ráfagas sin acoplar escrituras de analítica al proxy. | Consistencia eventual de unos segundos en paneles de métricas. |

---

## Módulos y referencia técnica

1. **Registro de servicios** con validación Anti-SSRF y visibilidad pública/privada.
2. **Gestión de endpoints** sincronizada desde contratos OpenAPI.
3. **Documentación OpenAPI 3.0/3.1** (límite `2 MB`, bloqueo de `$ref` remotos) y **diff visual** entre versiones.
4. **Versionado** con ciclo de vida (`DRAFT` → `PUBLISHED` → `DEPRECATED` → `RETIRED`).
5. **API Keys** (`af_live_<prefix>_<secret>`), hash `HMAC-SHA256`, revelado único y revocación inmediata.
6. **Cuotas y límites** periódicos por consumidor o plan.
7. **Rate limiting distribuido** con *Sliding Window Counter* atómico en Lua (**Valkey 8**).
8. **Control de acceso** RBAC multi-organización y validación de *scopes* por API key.
9. **Analítica de solicitudes** y **API Health Score** (`35/35/30`, grados `A–F`).
10. **Gestión de consumidores** y consumo de cuotas.
11. **Registro de errores** (RFC 9457) con `X-Request-Id` y redacción automática.
12. **Portal para desarrolladores** con catálogo publicado y **API Playground**.

<details>
<summary><strong>Endpoints principales y contrato REST (<code>/api/v1</code> y <code>/gw</code>)</strong></summary>

<br />

| Área | Rutas |
| :--- | :--- |
| **Data Plane (Gateway)** | `/gw/{orgSlug}/{serviceSlug}/{versionTag}/...` (protegido por `X-API-Key` o `Bearer`) |
| **Auth y sesiones** | `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `GET /.well-known/jwks.json` |
| **Servicios y OpenAPI** | `/api/v1/services`, `/api/v1/services/{id}/versions`, `/api/v1/versions/{id}/openapi`, `/api/v1/services/{id}/diff` |
| **Credenciales y límites** | `/api/v1/consumers`, `/api/v1/api-keys`, `/api/v1/api-keys/{id}/revoke`, `/api/v1/policies/*` |
| **Auditoría y errores** | `/api/v1/audit-logs`, `/api/v1/analytics/summary`, `/api/v1/errors` |

</details>

<details>
<summary><strong>Atajos de teclado y experiencia APIForge</strong></summary>

<br />

| Función | Detalle |
| :--- | :--- |
| **`Ctrl + K` / `Cmd + K`** | Abre la paleta de comandos para navegar entre vistas, Developer Portal o alternar tema |
| **Request Inspector Drawer** | Inspección lateral de solicitudes y errores RFC 9457 sin perder el contexto |
| **Anti-SSRF en tiempo real** | Validación inmediata al registrar servicios (`localhost`, `127.0.0.1`, RFC1918, `169.254.169.254`) |
| **Accesibilidad** | Estándar **WCAG 2.1 AA**, foco visible, `prefers-reduced-motion` y temas Dark/Light reales |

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
└── docs/               # en/, es/, decisions/ADR-001..005, SVGs, social-preview y capturas
```

</details>

---

## Casos de uso reales (Escenarios)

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
for i in $(seq 1 6); do
  curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8080/gw/acme/orders -H "X-API-Key: $API_KEY"
done
# 200, 200, 200, 200, 200, 429
```

```json
HTTP/1.1 429 Too Many Requests
Content-Type: application/problem+json
X-RateLimit-Remaining: 0
{
  "type": "https://apiforge.local/errors/rate-limit-exceeded",
  "title": "Rate limit exceeded",
  "status": 429,
  "detail": "Atomic Lua sliding window quota exhausted for tenant 'acme'."
}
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
HTTP/1.1 400 Bad Request
Content-Type: application/problem+json
{
  "type": "https://apiforge.local/errors/ssrf-blocked",
  "title": "Upstream URL rejected by SsrfGuard",
  "status": 400,
  "detail": "Link-local metadata address 169.254.169.254 is prohibited."
}
```

</details>

---

## Inicio rápido

```bash
# 1. Infraestructura base (PostgreSQL 18 + Valkey 8 + upstream-demo)
cp .env.example .env
docker compose --profile core up -d

# 2. Backend (Java 25 LTS — 5 módulos)
./mvnw -B test

# 3. Frontend (Admin Console + Developer Portal)
cd web
npm install
npm run dev
```

Más detalles en [`docs/es/user-guide/quickstart.md`](docs/es/user-guide/quickstart.md) y el runbook de operación e incidentes en [`docs/es/deployment/operations-runbook.md`](docs/es/deployment/operations-runbook.md).

## Licencia

Distribuido bajo licencia **MIT**. Consulta [LICENSE](LICENSE), [CONTRIBUTING.md](CONTRIBUTING.md) y [SECURITY.md](SECURITY.md).

<br />

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/footer-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/footer-light.svg" />
    <img alt="APIForge — Secure API Governance by Design" src="docs/footer-dark.svg" width="100%" />
  </picture>
  <br />
  <a href="#top"><sub>↑ Volver arriba</sub></a>
</div>
