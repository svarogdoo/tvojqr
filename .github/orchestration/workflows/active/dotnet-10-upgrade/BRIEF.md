# BRIEF

## User-Facing Goal

Keep the production backend on a supported LTS runtime before accepting paying customers.

## Success Criteria

- Every backend project targets `net10.0`.
- Microsoft package references use the current stable .NET 10 patch line.
- The production image builds and runs on ASP.NET Core 10.
- Tests, release compilation, migrations, and `/api/ready` pass.
- Production and local-development documentation reflects the runtime requirement.

## UX Notes

No user-facing UX or API behavior changes are intended.

## Risks Or Tradeoffs

Developers must install the .NET 10 SDK to run the backend directly. Docker verification avoids changing the host SDK installation.
