# Operations & Incident Runbook

## Backup & Recovery Targets
- **RPO:** <= 15 minutes (WAL archiving + automated backups).
- **RTO:** <= 30 minutes.
- Run periodic restore drills into an isolated database before major releases.

## Incident: Compromised Secret or API Key
1. Rotate `APIFORGE_HMAC_SECRET` / JWT signing keys in the secret manager.
2. Revoke affected API keys in Admin Console (publishes `key.revoked` to Valkey Pub/Sub).
3. Revoke active refresh-token families to force re-authentication.
4. Inspect `audit_log` and `gateway_error` using `X-Request-Id` for correlation.
