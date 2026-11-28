# IMPLEMENTATION

## Planned Changes

- Added ignored local frontend URL configuration so public links and QR testing remain local.
- Compacted account details, service billing, and invoice presentation.
- Removed stale project-editor guidance and reduced card padding, spacing, and redundant saved controls.
- Made slug actions and background controls efficient on mobile while retaining touch targets.
- Compacted the QR builder and Digital Menu controls.
- Hid Image/Digital Menu save bars until edits exist so they do not obstruct content.
- Corrected active-tab styling and narrow-screen grid overflow.
- Updated frontend dependencies until `npm audit` reported zero vulnerabilities, including the production contact mailer.
- Fixed startup migrations so `DATABASE_URL` and Railway connection fallbacks are honored instead of being skipped.
- Added `/api/ready` to check database connectivity and migration state.
- Restricted Swagger to development and added generic production exception responses plus HSTS.
- Added authenticated image count, size, MIME, and signature validation.
- Added contact text, email, attachment count, size, MIME, and signature validation plus a bot honeypot.
- Removed the vulnerable/unlicensed image-processing dependency and preserve validated original image formats.
- Excluded tracked local runtime uploads from production Docker images.
- Added `PRODUCTION.md` as the deployment, smoke-test, go-live, and rollback runbook.

## Files Touched

- `.github/orchestration/workflows/active/mvp-launch-readiness/*`
- `frontend/.env` (ignored local configuration)
- `README.md`
- `frontend/src/routes/account/+page.svelte`
- `frontend/src/routes/dashboard/projects/[projectId]/+page.svelte`
- `frontend/src/lib/components/ProjectQrBuilder.svelte`
- `frontend/src/lib/components/DigitalMenuEditor.svelte`
- `frontend/src/routes/contact/+page.svelte`
- `frontend/src/routes/contact/+page.server.ts`
- `frontend/src/lib/homepageCopy.ts`
- `frontend/package.json`
- `package-lock.json`
- `backend/src/HostingQr.Api/Endpoints/SystemEndpoints.cs`
- `backend/src/HostingQr.Api/Program.cs`
- `backend/src/HostingQr.Application/Assets/AssetService.cs`
- `backend/src/HostingQr.Infrastructure/Assets/ImageCompressionDecision.cs`
- `backend/src/HostingQr.Infrastructure/HostingQr.Infrastructure.csproj`
- `backend/src/HostingQr.Infrastructure/Migrations/MigrationRunner.cs`
- `backend/tests/HostingQr.Api.Tests/AssetServiceTests.cs`
- `backend/tests/HostingQr.Api.Tests/ImageCompressionDecisionTests.cs`
- `backend/tests/HostingQr.Api.Tests/PingEndpointTests.cs`
- `backend/.dockerignore`
- `.gitignore`
- `PRODUCTION.md`

## Verification

- Docker Compose configuration validated.
- PostgreSQL 16 container started healthy on port 5433.
- Development migrations completed; 17 public tables are present.
- Frontend started on `http://localhost:5173` and returned 200.
- Backend started on `http://localhost:5115`; API ping and Swagger returned 200.
- Google auth entry returned a valid Google redirect.
- Protected auth and project routes returned the expected 401 anonymously.
- Active Image and Digital Menu payloads, assets, languages, translations, disabled state, and missing state were validated against local data.
- Playwright browser smoke tests passed at 390 px and 1440 px for public rendering, Digital Menu language switching, image loading, overflow, disabled/missing states, pricing-to-contact transfer, protected-page anonymous UI, and contact-email configuration errors.
- Public view tracking incremented correctly.
- `npm run check` passed with 0 errors and 0 warnings.
- `npm run build` passed.
- `dotnet test backend/HostingQr.Backend.sln` passed all 62 tests.
- Authenticated settings states were rendered with isolated Playwright API mocks at 320px, 390px, and 1440px.
- Account/project overflow, active tabs, conditional save actions, project edits, and Digital Menu edits passed browser interaction checks.
- `npm audit --omit=dev` reports zero vulnerabilities.
- NuGet vulnerability scanning reports no vulnerable direct or transitive packages.
- Backend release build succeeds with zero warnings and zero errors.
- All 65 backend tests pass.
- Contact invalid-signature and oversized-file browser tests pass.
- Production-style startup using only `DATABASE_URL` runs migrations and returns ready.
- A no-cache production Docker build succeeds and excludes tracked runtime uploads.
- The production container returns ready against PostgreSQL with at least 15 migrations.
- Live frontend/API liveness, Google redirect, public R2-backed menu, mobile rendering, and pricing-to-contact flow pass.
- A clearly labeled production contact request was accepted by the configured email transport.

## Notes

The local stack remains running under the workspace `npm run dev` process. The repository is materially safer, but the current changes must be deployed and the external go-live gates in `PRODUCTION.md` must be completed before accepting paying customers.
