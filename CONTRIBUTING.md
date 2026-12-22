# Contributing to APIForge

Thank you for your interest in contributing to **APIForge**.

## Local Setup

### Backend (Java 25 LTS — Maven Reactor)
```bash
cp .env.example .env
docker compose --profile core up -d
./mvnw -B test
```

### Frontend (React 19 + Vite + TypeScript)
```bash
cd web
npm install
npm run typecheck
npm test -- --run
npm run build
```

## Workflow & Conventions

1. Create a feature branch from `main`.
2. Use **Conventional Commits** (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `ci:`).
3. Keep changes focused and preserve multi-tenant **PostgreSQL 18 RLS** boundaries and `SecretRedactor` rules.
4. Ensure Maven tests, `npm run typecheck`, `npm test -- --run`, and `npm run build` pass before opening a Pull Request.

## Security

Please do not open public issues for security vulnerabilities. Follow [SECURITY.md](SECURITY.md) instead.

## Pull Request Checklist

- [ ] Tests added or updated for functional changes
- [ ] No secrets, `.env` files, or unredacted tokens committed
- [ ] Documentation / README updated if public contracts changed
- [ ] CI checks green
