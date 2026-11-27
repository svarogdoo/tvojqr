# IMPLEMENTATION

## Planned Changes

- Simplified pricing CTAs to contact-form navigation and removed dormant checkout UI code.
- Replaced temporary payment messaging with localized assisted setup and manual invoicing copy.
- Updated legal and roadmap language for owner-issued invoices.

## Files Touched

- `frontend/src/routes/pricing/+page.svelte`
- `frontend/src/routes/contact/+page.svelte`
- `frontend/src/routes/privacy/+page.svelte`
- `frontend/src/routes/terms/+page.svelte`
- `README.md`
- `.github/orchestration/workflows/active/manual-invoicing-launch/*`

## Verification

- `npm run check` in `frontend/`: passed with 0 errors and 0 warnings.
- `npm run build` in `frontend/`: passed.
- `dotnet test backend/HostingQr.Backend.sln`: passed, 61 tests.
- `git diff --check`: passed.

## Notes

The existing contact action already includes plan and billing-cycle values in the email sent to the owner. Backend automated-payment integration remains dormant and unchanged.
