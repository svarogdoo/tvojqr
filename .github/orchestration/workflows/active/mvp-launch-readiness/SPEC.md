# SPEC

## Scope

The completed scope covers local startup, browser/API flow testing, and mobile-first account and project settings refinement.

## Affected Areas

- Docker Compose PostgreSQL
- ASP.NET Core backend
- SvelteKit frontend
- Local environment configuration
- Account and project settings UI
- QR builder and Digital/Image Menu save controls

## Technical Approach

Use repository scripts and Playwright browser probes, then make minimal responsive UI changes based on rendered mobile and desktop states.

## Assumptions

Docker Desktop is running as confirmed by the user.

## Risks

Missing secrets may prevent external integrations while leaving core local startup functional.
