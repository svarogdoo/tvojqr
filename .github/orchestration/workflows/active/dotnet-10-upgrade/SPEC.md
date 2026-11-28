# SPEC

## Scope

Retarget the existing backend solution and tests from .NET 9 to .NET 10 LTS, align explicit Microsoft packages to stable `10.0.15`, and update the Docker build/runtime images.

## Affected Areas

- Five backend project files.
- Backend multi-stage Dockerfile.
- Production and local-development documentation.
- README task status.

## Technical Approach

- Change all `TargetFramework` values from `net9.0` to `net10.0`.
- Change explicit `Microsoft.AspNetCore.*` and `Microsoft.Extensions.*` references from `9.0.4` to `10.0.15`.
- Keep compatible third-party dependencies unchanged to minimize risk.
- Change SDK and ASP.NET Docker image tags from `9.0` to `10.0`.
- Build and test with an official .NET 10 SDK, then exercise the production container against PostgreSQL.

## Assumptions

- Current application code does not depend on removed .NET 9 behavior.
- Existing SQL migrations remain runtime-independent and require no changes.
- Railway builds from `backend/Dockerfile` and therefore receives the runtime upgrade automatically.

## Risks

- Framework behavioral changes could affect authentication or integration tests.
- An older test adapter may need a compatibility update if it cannot execute `net10.0` tests.
- Floating `10.0` Docker tags receive later servicing updates; explicit NuGet packages remain pinned until maintained.
