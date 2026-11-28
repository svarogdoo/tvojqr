# INTENT

## User Request

Automate the non-manual production launch checks and provide a repeatable smoke-test command.

## Requested Outcome

A dependency-free command verifies HostingQr's public production routes, API readiness, migrations, authorization boundary, and Google OAuth callback configuration without creating or modifying customer data.

## Constraints

- Do not submit forms, create records, send email, or require credentials.
- Do not call public project APIs that increment customer view analytics.
- Keep production URLs configurable.
- Preserve the remaining manual launch checklist.

## Open Questions

None.
