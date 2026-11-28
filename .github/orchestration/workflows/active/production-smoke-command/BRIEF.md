# BRIEF

## User-Facing Goal

Make the safe part of post-deployment verification a single command while keeping account and infrastructure checks explicit.

## Success Criteria

- `npm run smoke:production` fails on an unhealthy public route or invalid production configuration.
- Readiness requires `status=ready` and at least 15 migrations.
- OAuth must use the HTTPS HostingQr callback.
- Anonymous account access must remain protected.
- The command performs no business-data mutations.

## UX Notes

Console output should identify each passing check and provide a clear error when a check fails.

## Risks Or Tradeoffs

Authenticated workflows, email delivery, private storage, and backup restoration cannot be validated safely without credentials and remain manual.
