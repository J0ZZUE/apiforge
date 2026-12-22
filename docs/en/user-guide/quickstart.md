# Quickstart Guide

```bash
cp .env.example .env
docker compose --profile core up -d
```

Run backend tests:
```bash
./mvnw -B test
```

Run frontend checks:
```bash
cd web && npm install && npm run typecheck && npm test -- --run && npm run build
```

## Known Residual Limitations (v1.0.0)
- UI defaults to clearly labeled synthetic demo data (`SYNTHETIC DEMO DATA`) when `control-api` is not running locally.
- Live Docker/Testcontainers RLS and `k6` benchmarks require an active Docker daemon.
