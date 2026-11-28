# REVIEW

## Findings

- No core local-startup blockers.
- Contact-form email cannot be fully exercised until `EMAIL_USER` and `EMAIL_PASS` are configured for the frontend process.
- No blocking defects were found in active public Image/Digital Menus, multilingual switching, disabled/missing pages, pricing-to-contact navigation, or anonymous protected-page behavior.
- Account and project settings were unnecessarily tall on mobile, included stale explanatory copy, and showed inactive save controls.
- The Digital Menu saved-state bar obscured editable content, and tab styling could make the inactive tab appear selected.
- Project settings exceeded the viewport width at 320px because grid children retained their minimum content width.
- Production migrations could be requested but silently skipped when Railway fallback variables supplied the connection.
- Public contact and authenticated image uploads lacked hard attachment limits and signature validation.
- Clean Docker restore exposed high-severity ImageSharp advisories; patched releases require a production license.
- The backend had liveness only, allowing a deployment with a broken database or incomplete schema to look healthy.
- Tracked local uploads would have been copied into the public production image.
- Swagger and raw unhandled failures were exposed in production.

## Residual Risks

- A valid Google redirect confirms local configuration is present, but completing interactive Google login requires browser testing in the end-to-end phase.
- R2 is intentionally not exercised locally because development storage uses the local provider.
- Authenticated project editing, QR generation, client transfer, and invoice screens were covered by the backend test harness but not by a live authenticated browser session.
- Browser smoke coverage is currently ephemeral; the repository does not yet have a persistent Playwright suite.
- Account identity remains read-only; editable profile data would require a separate product/backend decision.
- The backend still targets unsupported .NET 9 and must move to a supported .NET LTS release before general availability.
- The new readiness endpoint and migration fix are not live until this work is deployed and Railway uses `/api/ready`.
- Private-invoice R2 storage, invitation SMTP, owner admin bootstrap, and the complete authenticated production flow remain externally unverified.
- Production Data Protection keys are not persisted, so redeploys may invalidate sessions.
- Durable rate limiting/CAPTCHA, monitoring, CI gates, and a tested database restore procedure remain outstanding.
- Project deletion can leave orphaned R2 objects.
- Three local upload files remain tracked in Git, although Docker now excludes them; their eventual deletion requires provenance confirmation.

## Verification Notes

- Database, migrations, frontend, backend, Swagger, Google auth entry, and protected-route behavior were probed successfully.
- Mobile and desktop Playwright smoke tests passed with no page exceptions or horizontal viewport overflow.
- Frontend checks/build and all 62 backend tests passed.
- Post-change settings interactions passed at 320px, 390px, and 1440px with no horizontal overflow.
- Save actions now appear only when changes exist, and the selected editor tab is visually unambiguous.
- Dependency audits are clean, backend release build has zero warnings, all 65 tests pass, and the production Docker image builds without vulnerable image-processing dependencies.
- Local and containerized readiness checks pass with 15 migrations.
- Production public pages, R2 assets, pricing contact routing, Google OAuth entry, and contact email transport were smoke-tested successfully.

## Launch Verdict

- Pitch/demo: ready.
- Controlled pilot: ready after deploying this work and completing the external storage/auth/admin checks in `PRODUCTION.md`.
- General paid launch: not yet; the .NET LTS upgrade and remaining go-live gates are blockers.
