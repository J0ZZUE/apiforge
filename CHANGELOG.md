# Changelog

All notable changes to this project will be documented in this file.
This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-21

### Added
- **M1 (Foundation):** Multi-module Maven reactor (`Java 25 LTS`, `Spring Boot 4.2.1`, `Spring Cloud 2026.0.0`), `shared-kernel` (`SecretRedactor`, `SsrfGuard`, `TenantContext`, RFC 9457), PostgreSQL 18 schema + RLS (`V1`), Valkey 8, Docker Compose profiles, and ADRs `ADR-001..005`.
- **M2 (Control Plane):** `RS256` JWT + JWKS, `Argon2id` password hashing, refresh-token family rotation (`V2`), `TenantRlsHelper`, `AuditService`, `InvalidationPublisher`, `ApiKeyCrypto`, and safe `OpenApiService` (2 MB limit, remote `$ref` blocking, version diff).
- **M3 (Data Plane & Telemetry):** Caffeine L1 cache, atomic Lua Sliding Window + Quota script, Gateway filters `1–6` with RFC 9457 error responses, `TelemetryBatchProcessor` (secret scrubbing + DLQ), and deterministic `ApiHealthScoreCalculator`.
- **M4 (Web UI):** React 19 + TypeScript `strict` + Vite + Tailwind CSS v4 Admin Console and Developer Portal with Dark-first / Light mode, `⌘K` Command Palette, Request Inspector Drawer, Anti-SSRF form validation, one-time API key reveal/revoke, and API Playground.
- **M5 & M6 (Ops & Release):** Hardened `non-root` Dockerfiles, Grafana dashboard & Prometheus datasource, `k6` SLO script, idempotent synthetic seed SQL, GitHub Actions CI with Trivy + CycloneDX SBOM, Dependabot, Kubernetes HPA manifest, Terraform reference, and synchronized bilingual docs (`en` / `es`).
