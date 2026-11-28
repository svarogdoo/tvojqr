# SPEC

## Scope

Add a Node-based public production smoke script, expose it through the root npm scripts, document its usage, and update launch records after verification.

## Affected Areas

- Root workspace scripts.
- Production smoke tooling.
- Production runbook and launch workflow records.

## Technical Approach

- Use Node's built-in `fetch` and `AbortSignal.timeout`; add no packages.
- Check marketing/legal/SEO and demo-page HTTP responses.
- Parse `/api/ready` and require at least 15 migrations.
- Check `/api/ping`, anonymous `/api/auth/me`, and the Google OAuth redirect target/callback.
- Allow an optional direct asset URL check without querying analytics-counted project APIs.

## Assumptions

- Local tooling uses a current Node LTS release with built-in `fetch`.
- The production frontend and API retain their current public route shapes.

## Risks

- Public HTTP checks cannot prove client-side rendering or authenticated business workflows.
- Google may change its authorization host or URL shape; validation should focus on the expected host and callback parameter.
