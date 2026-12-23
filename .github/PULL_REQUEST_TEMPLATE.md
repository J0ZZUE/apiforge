## Summary
Describe what this Pull Request changes and why.

## Linked Issue
Closes #

## Verification Checklist
- [ ] `./mvnw -B test` passes across all Maven modules (if backend touched).
- [ ] `npm run lint`, `npm run test`, and `npm run build` pass in `frontend/` (if frontend touched).
- [ ] No secrets, `.env` files, or raw credentials in the diff or logs (`SecretRedactor` preserved).
- [ ] PostgreSQL RLS and anti-SSRF guards preserved; ADR updated in `docs/decisions/` if architecture changed.
