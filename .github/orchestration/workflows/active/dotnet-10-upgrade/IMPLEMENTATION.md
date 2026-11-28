# IMPLEMENTATION

## Planned Changes

- Retargeted the solution and tests to `net10.0`.
- Aligned explicit Microsoft package references with stable `10.0.15` servicing packages.
- Removed framework-supplied package references identified as redundant by .NET 10.
- Updated the forwarded-header network API to its .NET 10 replacement.
- Switched production build and runtime container images to .NET 10.
- Updated runtime prerequisites and launch-readiness documentation.

## Files Touched

- `backend/src/HostingQr.Api/HostingQr.Api.csproj`
- `backend/src/HostingQr.Api/Program.cs`
- `backend/src/HostingQr.Application/HostingQr.Application.csproj`
- `backend/src/HostingQr.Domain/HostingQr.Domain.csproj`
- `backend/src/HostingQr.Infrastructure/HostingQr.Infrastructure.csproj`
- `backend/tests/HostingQr.Api.Tests/HostingQr.Api.Tests.csproj`
- `backend/Dockerfile`
- `README.md`
- `PRODUCTION.md`
- `.github/orchestration/workflows/active/dotnet-10-upgrade/*`

## Verification

- Official SDK `10.0.404` restore: passed without warnings.
- Release tests: 65 passed, 0 failed.
- Release build: passed with 0 warnings and 0 errors.
- Transitive NuGet vulnerability audit: no vulnerable packages.
- Production Docker build: passed.
- Runtime: ASP.NET Core and .NET Core `10.0.15`.
- Production container migrations: completed against local PostgreSQL.
- `GET /api/ready`: HTTP 200 with `status=ready` and 15 migrations.

## Notes

The host SDK installation is not writable, so verification used the official SDK in an isolated temporary location and the production Dockerfile. A normal local development environment must install the .NET 10 SDK.
