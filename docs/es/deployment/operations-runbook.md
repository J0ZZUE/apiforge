# Runbook de Operación e Incidentes

## Objetivos de Respaldo y Recuperación
- **RPO:** <= 15 minutos (archivado WAL + respaldos automatizados).
- **RTO:** <= 30 minutos.
- Ejecutar simulacros periódicos de restauración en una base de datos aislada antes de releases mayores.

## Incidente: Secreto o API Key Comprometida
1. Rotar `APIFORGE_HMAC_SECRET` / claves de firma JWT en el gestor de secretos.
2. Revocar las API keys afectadas en Admin Console (publica `key.revoked` en Valkey Pub/Sub).
3. Revocar las familias activas de *refresh tokens* para forzar reautenticación.
4. Revisar `audit_log` y `gateway_error` correlacionando por `X-Request-Id`.
