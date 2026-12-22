# Guía de Inicio Rápido

```bash
cp .env.example .env
docker compose --profile core up -d
```

Ejecutar pruebas backend:
```bash
./mvnw -B test
```

Ejecutar validaciones frontend:
```bash
cd web && npm install && npm run typecheck && npm test -- --run && npm run build
```

## Limitaciones Residuales Conocidas (v1.0.0)
- La interfaz usa datos sintéticos de demostración claramente etiquetados (`SYNTHETIC DEMO DATA`) cuando `control-api` no está corriendo localmente.
- Las pruebas en vivo con Docker/Testcontainers (RLS) y `k6` requieren un daemon de Docker activo.
