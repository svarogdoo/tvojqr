# INTENT

## User Request

Upgrade the HostingQr backend from .NET 9 to the supported .NET 10 LTS release and continue through verification.

## Requested Outcome

All backend projects, Microsoft framework packages, and production container images use .NET 10 without changing application behavior or the database schema.

## Constraints

- Preserve the existing API, authentication, storage, and migration behavior.
- Use stable .NET 10 packages and container images.
- Keep third-party dependency changes outside scope unless compatibility requires them.
- Verify with the official SDK/container because the host currently has only .NET 9 SDKs.

## Open Questions

None.
