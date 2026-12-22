<a id="top"></a>
<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/banner-light.svg" />
    <img alt="APIForge — Plataforma multi-organización de gestión de APIs" src="docs/banner-dark.svg" width="100%" />
  </picture>

  <br />

  <p>
    <strong>Español</strong> · <a href="README.en.md">English</a>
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
    <a href="#propósito-y-visión"><strong>Propósito</strong></a> ·
    <a href="#casos-de-uso"><strong>Casos de uso</strong></a> ·
    <a href="#comparativa"><strong>Ventajas</strong></a> ·
    <a href="#recorrido-visual"><strong>Recorrido</strong></a> ·
    <a href="#evidencia-real-de-pruebas"><strong>Evidencia real</strong></a> ·
    <a href="#módulos-y-capacidades"><strong>Módulos</strong></a> ·
    <a href="#arquitectura"><strong>Arquitectura</strong></a> ·
    <a href="#desarrollo-local"><strong>Desarrollo</strong></a>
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
    <img alt="Pilares clave de APIForge" src="docs/bento-dark.svg" width="100%" />
  </picture>
</p>

<br />
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/divider-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="docs/divider-light.svg" />
  <img alt="" src="docs/divider-dark.svg" width="100%" />
</picture>

## Propósito y visión

Administrar múltiples APIs suele fracturarse entre gateways sin observabilidad, contratos OpenAPI desactualizados, credenciales compartidas y fugas de secretos en logs. **APIForge** unifica todo el ciclo de vida en una plataforma **segura desde el diseño, auditable y reproducible**, apoyada en cuatro decisiones clave:

1. **Separación real Data Plane / Control Plane:** el tráfico de consumidores pasa por un gateway reactivo sobre Netty (`gateway/`), completamente desacoplado de las consultas administrativas (`control-api/`) y de la ingesta de métricas (`telemetry-worker/`).
2. **Aislamiento multi-organización verificable:** base de datos PostgreSQL 18 compartida con `organization_id` obligatorio, `ENABLE` + `FORCE ROW LEVEL SECURITY` y rol de ejecución `apiforge_app` con **`NOBYPASSRLS`**.
3. **Licencias limpias y rendimiento predecible:** adopción de **Valkey 8** (BSD-3-Clause, 100% compatible con Redis RESP2/RESP3) para *rate limiting* atómico en Lua, cuotas y Pub/Sub de invalidación instantánea (`< 2 s`).
4. **Identidad visual propia y accesible:** consola Dark-first con soporte Light mode, contraste **WCAG 2.1 AA**, tipografía monoespaciada tabular, paleta `⌘K`, *Request Inspector Drawer* y separación clara entre **Admin Console** y **Developer Portal**.

> [!TIP]
> **Seguridad por diseño:** Ningún log ni registro de error almacena encabezados `Authorization`, `X-API-Key`, cookies ni claves sensibles (`SecretRedactor`). Todas las URLs *upstream* pasan por validación **Anti-SSRF** (`SsrfGuard`) bloqueando rangos privados, *loopback* y metadata cloud (`169.254.169.254`).

---

## Casos de uso

<table>
  <tr>
    <td width="50%">
      <strong>Equipos de plataforma e ingeniería</strong><br />
      <sub>Registra servicios, gestiona versiones (<code>DRAFT</code> → <code>PUBLISHED</code> → <code>DEPRECATED</code> → <code>RETIRED</code>), importa OpenAPI 3.0/3.1 y visualiza el <em>diff</em> entre versiones.</sub>
    </td>
    <td width="50%">
      <strong>Seguridad y AppSec</strong><br />
      <sub>Emite API keys con revelado único (<code>HMAC-SHA256</code>), revócalas en tiempo real vía Pub/Sub, aplica cuotas y audita eventos sensibles sin filtrar secretos.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>Observabilidad y SRE</strong><br />
      <sub>Monitorea latencia <code>p95</code>, tasas de error <code>4xx/429/5xx</code> y el <strong>API Health Score</strong> determinístico (35% Diseño · 35% Seguridad · 30% Rendimiento).</sub>
    </td>
    <td width="50%">
      <strong>Consumidores de APIs</strong><br />
      <sub>Explora el catálogo publicado en el <strong>Developer Portal</strong>, prueba endpoints desde el <em>API Playground</em> y consulta el uso de tus credenciales y cuotas.</sub>
    </td>
  </tr>
</table>

---

## Comparativa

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

### Acceso Zero-Trust y seguridad desde el primer píxel

<p align="center">
  <img src="docs/screenshots/auth-dark.png" alt="Pantalla de Login y Registro de APIForge con medidor de fortaleza, acceso rápido demo y tarjeta de aislamiento" width="100%" />
</p>

### Request Inspector con redacción automática y RFC 9457

<p align="center">
  <img src="docs/screenshots/inspector-dark.png" alt="Request Inspector Drawer en APIForge mostrando cabeceras redactadas y detalle RFC 9457" width="100%" />
</p>

Capturas reales Retina **`2x` (`1440x900`)** ejecutadas en **Microsoft Edge headless** sobre el build de producción de `web/` con datos sintéticos etiquetados (`SYNTHETIC DEMO DATA`):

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
      <sub><strong>Admin Console (Modo Claro)</strong> — Tema calibrado WCAG 2.1 AA (<code>#F6F8FB</code>), no una inversión automática.</sub>
    </td>
  </tr>
</table>

---

## Evidencia real de pruebas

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
| **Frontend (`tsc --noEmit` + `vite build`)** | `PASÓ` | `0` errores TypeScript; bundle de producción generado (`8.76 s`). |
| **Frontend (`vitest --run`)** | `PASÓ` | **7/7** tests en verde (`App.test.tsx`). |
| **Docker Compose / `k6` / Testcontainers en vivo** | `NO EJECUTADA` | Compose, Dockerfiles `non-root`, K8s HPA, Terraform y script `k6` listos; ejecución pendiente de daemon Docker activo. |

---

## Módulos y capacidades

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

---

## Arquitectura

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/workflow-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/workflow-light.svg" />
    <img alt="Flujo de solicitud de APIForge en 4 etapas" src="docs/workflow-dark.svg" width="100%" />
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
    <img alt="Tokens de color APIForge" src="docs/palette-dark.svg" width="100%" />
  </picture>
</p>

<details>
<summary><strong>Endpoints principales y contrato REST (`/api/v1` y `/gw`)</strong></summary>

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
<summary><strong>Estructura principal del repositorio</strong></summary>

<br />

```text
apiforge/
├── shared-kernel/      # SecretRedactor, SsrfGuard, TenantContext, ProblemTypes (RFC 9457)
├── gateway/            # Reactive Data Plane (filtros 1-6, Caffeine L1, Valkey Lua, Streams)
├── control-api/        # Control Plane (RS256/Argon2id, Flyway V1/V2 + RLS, OpenAPI)
├── telemetry-worker/   # Consumer Group de Valkey Streams, DLQ y API Health Score
├── web/                # Admin Console + Developer Portal (React 19, Vite, Tailwind v4)
├── infra/              # Docker Compose, roles PostgreSQL, seed demo, Grafana, k6, K8s, Terraform
└── docs/               # en/, es/, decisions/ADR-001..005, SVGs y screenshots reales
```

</details>

---

## Desarrollo local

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

Distribuido bajo licencia **MIT**. Consulta [LICENSE](LICENSE) y [SECURITY.md](SECURITY.md).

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
