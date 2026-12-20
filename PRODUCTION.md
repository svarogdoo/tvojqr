# HostingQr Production Runbook

This runbook is the source of truth for deploying and checking the manual-invoicing MVP.

## Deployment Layout

- Netlify service root: `frontend`
- Netlify build command: `npm run build`
- Netlify must use SvelteKit SSR/functions; the contact form is not static.
- Railway service root: `backend`
- Railway Dockerfile: `Dockerfile`
- Railway readiness path: `/api/ready`
- Frontend domain: `https://hostingqr.com`
- Backend domain: `https://api.hostingqr.com`

Pin a supported Node LTS release in Netlify. The backend Docker image and live Railway deployment target .NET 10 LTS.

## Netlify Variables

Required:

```text
PUBLIC_API_BASE_URL=https://api.hostingqr.com
PUBLIC_SITE_URL=https://hostingqr.com
EMAIL_USER=contact-mailbox@example.com
EMAIL_PASS=provider-app-password
```

Optional:

```text
PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN=your-site-token
PUBLIC_GOOGLE_TAG_MANAGER_ID=GTM-W5NQN7P5
```

`EMAIL_USER` and `EMAIL_PASS` are secrets. The contact form cannot accept plan requests without them.

The Cloudflare token and Google Tag Manager container ID are public identifiers, not secrets. Google Tag Manager loads only after optional analytics consent. Configure a GA4 Google tag in container `GTM-W5NQN7P5`, publish the container, and verify that no request to `googletagmanager.com` occurs before consent.

## Railway Variables

Core application:

```text
Auth__FrontendBaseUrl=https://hostingqr.com
GoogleAuth__ClientId=production-google-client-id
GoogleAuth__ClientSecret=production-google-client-secret
Database__ConnectionString=postgresql://user:password@host:5432/database
Migrations__RunOnStartup=true
```

Public menu assets:

```text
Storage__Provider=R2
Storage__R2__AccountId=cloudflare-account-id
Storage__R2__AccessKeyId=public-assets-access-key
Storage__R2__SecretAccessKey=public-assets-secret
Storage__R2__BucketName=public-assets-bucket
Storage__R2__PublicBaseUrl=https://assets.hostingqr.com
```

Private invoices:

```text
PrivateInvoices__Provider=R2
PrivateInvoices__R2__AccountId=cloudflare-account-id
PrivateInvoices__R2__AccessKeyId=private-invoices-access-key
PrivateInvoices__R2__SecretAccessKey=private-invoices-secret
PrivateInvoices__R2__BucketName=private-invoices-bucket
```

Client invitation email:

```text
Smtp__Host=smtp-provider-host
Smtp__Port=587
Smtp__Username=smtp-user
Smtp__Password=smtp-password
Smtp__FromAddress=support@hostingqr.com
Smtp__FromName=HostingQr
Smtp__EnableSsl=true
```

Use a private R2 bucket and separate credentials for invoices. The manual-invoicing deployment does not use automated payment-provider variables.

If Polar was configured before the manual-invoicing launch, remove its Railway variables and local user-secrets, delete the webhook targeting `/api/billing/polar/webhook`, and revoke the unused API token and webhook secret. Historical billing-event migrations remain in place to preserve migration history.

## Google OAuth

Configure this authorized redirect URI in Google Cloud:

```text
https://api.hostingqr.com/api/auth/google/callback
```

The backend frontend origin must be exactly `https://hostingqr.com` without a trailing slash.

## First Deployment

1. Provision PostgreSQL and set all Railway variables.
2. Provision the public-assets and private-invoice R2 buckets.
3. Deploy the backend and require `GET /api/ready` to return HTTP 200.
4. Confirm the readiness payload reports at least 15 migrations.
5. Configure Google OAuth and test sign-in from the production frontend.
6. Deploy the frontend with all Netlify variables.
7. Sign in as the owner and grant that account the `admin` entitlement using a controlled database operation.
8. Complete the smoke tests below before accepting a customer.

## Automated Production Smoke Test

After each deployment, run the anonymous checks from the repository root:

```sh
npm run smoke:production
```

Override `SMOKE_SITE_URL`, `SMOKE_API_URL`, or `SMOKE_TIMEOUT_MS` when checking another environment. Set `SMOKE_ASSET_URL` to a known public R2 object URL to include direct asset availability without incrementing project view analytics.

## Manual Production Smoke Test

1. Open the homepage, pricing, privacy, and terms pages.
2. Submit a plan request and confirm the support mailbox receives it.
3. Sign in with Google and sign out again.
4. Create one Image Menu and one Digital Menu.
5. Add a second language and save translated content.
6. Upload menu images and a Digital Menu cover image.
7. Confirm assets use the configured R2 domain and remain available after a backend redeploy.
8. Publish each menu and scan/download its QR code.
9. Confirm mobile public pages, language switching, disabled pages, and view counts.
10. Invite a test client and accept the transfer.
11. Set the client's manual billing schedule.
12. Upload a test invoice, download it as the client, then delete it.

## Go-Live Gate

Do not accept paying customers until all items are true:

- `/api/ready` returns HTTP 200 after a clean deploy.
- PostgreSQL backup ownership is known and a restore has been tested.
- Public assets and private invoices use durable R2 storage.
- Contact and invitation emails are delivered successfully.
- Google sign-in works on the production domains.
- Data Protection keys use persistent storage so backend redeploys do not invalidate sessions.
- The owner admin entitlement is configured.
- The backend runs on a supported .NET release.
- The automated and authenticated manual production smoke tests pass.
- Privacy and Terms text has received qualified local legal review.

Known operational follow-ups include durable rate limiting or CAPTCHA, production monitoring, CI quality gates, and deleting R2 objects when an entire project is removed.

## Rollback

1. Stop new customer onboarding.
2. Roll Railway and Netlify back to the last known-good deployment.
3. Do not roll the database schema backward automatically.
4. Verify `/api/ready`, Google login, one public menu, and one R2 asset.
5. If data integrity is affected, restore into a separate database first and inspect it before changing production.
