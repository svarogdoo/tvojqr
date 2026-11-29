# Backend

This folder contains the `.NET` product backend foundation.

Current stack:

- `ASP.NET Core` Web API
- `Dapper`
- `Npgsql`
- `Swagger`

Current structure:

- `src/HostingQr.Api`
- `src/HostingQr.Application`
- `src/HostingQr.Domain`
- `src/HostingQr.Infrastructure`
- `tests/HostingQr.Api.Tests`

Current endpoint:

- `GET /api/auth/google`
- `GET /api/auth/me`
- `POST /api/auth/sign-out`
- `GET /api/ping`
- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/{projectId}`
- `POST /api/projects/{projectId}/languages`
- `DELETE /api/projects/{projectId}/languages/{languageCode}`
- `GET /api/slugs/{slug}/availability`
- `POST /api/slugs/generate`
- `GET /api/public/{slug}`
- `GET /api/billing/entitlement`
- `GET /api/billing/manual-profile`
- `POST /api/billing/checkout`
- `POST /api/billing/polar/webhook`
- `GET /api/admin/clients`
- `GET /api/admin/menus`
- `PUT /api/admin/clients/{userId}/billing`
- `POST|GET /api/admin/clients/{userId}/invoices`
- `DELETE /api/admin/invoices/{invoiceId}`
- `GET /api/invoices`
- `GET /api/invoices/{invoiceId}/download`
- `POST /api/admin/projects/{projectId}/invitations`
- `DELETE /api/admin/invitations/{invitationId}`
- `GET /api/invitations/{token}`
- `POST /api/invitations/{token}/accept`

Current notes:

- one user can own multiple projects
- each project currently has one active slug
- each project has one default language variant and can have additional language variants
- random slug generation is server-side and uniqueness-checked
- cookie auth is wired for backend sessions
- session cookies currently use a 14-day idle timeout with sliding expiration
- Google auth is scaffolded and needs real credentials in config/env
- SQL migration support is included through embedded `.sql` scripts
- migrations run automatically in the Development environment once local PostgreSQL is available
- local Docker PostgreSQL is expected on `localhost:5433`
- uploaded files use local disk only when local storage is explicitly selected or R2 is not configured
- production uploads should use Cloudflare R2 by setting the R2 settings below; `Storage__Provider=R2` can be set explicitly, but complete R2 settings are enough to select R2 automatically

Required local auth/frontend config:

- backend user-secrets or env/config override for:
  - `GoogleAuth:ClientId`
  - `GoogleAuth:ClientSecret`
  - `Auth:FrontendBaseUrl`
- frontend public env:
  - `PUBLIC_API_BASE_URL` (defaults to `http://localhost:5115` if unset)

Production auth/frontend alignment:

- backend `Auth__FrontendBaseUrl` must be your real frontend origin, for example `https://hostingqr.com`
- frontend `PUBLIC_API_BASE_URL` must be your real backend API origin, for example `https://api.hostingqr.com`
- if backend `Auth__FrontendBaseUrl` still points to localhost, Google sign-in will redirect back to localhost even if the frontend API URL is correct

Cloudflare R2 storage config:

- keep these values only in backend env/user-secrets/Railway variables, never in frontend env
- local development uses local disk storage via `appsettings.Development.json`

```bash
Storage__Provider=R2
Storage__R2__AccountId=your-cloudflare-account-id
Storage__R2__AccessKeyId=your-r2-access-key-id
Storage__R2__SecretAccessKey=your-r2-secret-access-key
Storage__R2__BucketName=your-r2-bucket-name
Storage__R2__PublicBaseUrl=https://your-public-r2-url-or-custom-domain
```

When R2 is enabled, the backend stores the R2 object key in Postgres and returns public image URLs built from `Storage__R2__PublicBaseUrl`. For example, the database stores `projects/.../image.jpg`, while API responses return `https://assets.hostingqr.com/projects/.../image.jpg`.

Image upload handling:

- JPG, PNG, WebP, and GIF signatures are validated against their declared content type
- valid images are stored in their original format; the backend does not currently convert or compress uploads

Pricing entitlement tiers:

- supported customer tiers are `free`, `standard`, and `plus`
- internal `admin` tier is available for unrestricted owner/admin access and should not be shown publicly
- users without an active row in `user_entitlements` receive tier `none` and cannot use project tools
- project and language limits are enforced server-side:
  - `free`: 1 project, 1 language per project
  - `standard`: 1 project, 3 languages per project
  - `plus`: 5 projects, 7 languages per project
  - `admin`: unrestricted
- until checkout/admin tooling exists, a tier can be assigned manually in SQL:

```sql
insert into user_entitlements (user_id, tier, is_active, granted_manually)
values ('user-id-here', 'free', true, true)
on conflict (user_id) do update set
    tier = excluded.tier,
    is_active = excluded.is_active,
    granted_manually = excluded.granted_manually,
    updated_at = now();
```

To remove access, set `is_active = false` for that user's entitlement row.

To grant unrestricted internal access, use tier `admin` instead of `free`.

Dormant Polar checkout config:

The initial launch uses manual invoicing. The Polar endpoints and integration remain in the backend but are not part of the current customer flow.

- keep the Polar access token and product IDs only in backend env/user-secrets/Railway variables, never in frontend env
- `Polar__AccessToken` should be an API key with `checkouts:write` and `customer_sessions:write`; `checkouts:read` is optional
- `Polar__SuccessUrl` is where Polar redirects after successful checkout
- `Polar__CancelUrl` is used as Polar's checkout return URL/back destination
- checkout creates Polar sessions; the basic webhook updates `user_entitlements` after trusted Polar payment/subscription events
- the account billing portal creates Polar customer sessions from the current app user ID as `external_customer_id`
- `Polar__WebhookSecret` is required for the Polar Raw webhook endpoint and must match the endpoint secret in Polar

```bash
Polar__AccessToken=your-polar-api-key
Polar__WebhookSecret=your-polar-webhook-secret
Polar__SuccessUrl=https://hostingqr.com/dashboard
Polar__CancelUrl=https://hostingqr.com/pricing
Polar__Products__StandardMonthly=b0e6fd14-2373-4a77-99aa-ee9dc4b8bc92
Polar__Products__StandardAnnual=0f0ea548-09da-4eea-95ad-38423b1184ab
Polar__Products__PlusMonthly=817a9d13-84c2-4d8-9cf5-1a3caaf7e627
Polar__Products__PlusAnnual=387c57c1-abde-44f3-1b511d27c34b
```

For local development, use user-secrets instead of committing real values:

```bash
dotnet user-secrets --project src/HostingQr.Api set "Polar:AccessToken" "your-polar-api-key"
dotnet user-secrets --project src/HostingQr.Api set "Polar:WebhookSecret" "your-polar-webhook-secret"
```

Polar webhook setup:

- endpoint URL: `https://api.hostingqr.com/api/billing/polar/webhook`
- format: `Raw`
- selected events for the basic integration: `order.paid`, `subscription.active`, `subscription.created`, `subscription.updated`, `subscription.canceled`, and `subscription.revoked`
- webhook requests are verified using Standard Webhooks headers before entitlement changes are applied
- activation events update `user_entitlements` for `standard` and `plus` tiers from checkout metadata
- cancellation events only change access when Polar includes a clear period end or immediate revocation event
- signed webhook deliveries are stored in `billing_events` for debugging and support investigation; Polar remains the source of truth for payment records

Billing event audit storage:

- `billing_events` records the provider, provider event ID, event type, optional user/tier/provider object IDs, processed action, entitlement result, raw payload, and timestamps
- invalid webhook signatures are rejected before any event is stored
- duplicate provider event IDs are ignored safely
- use `user_entitlements` for current access state and `billing_events` for historical webhook investigation
- raw webhook payloads are retained; define a retention and privacy policy before using this integration long term

Customer billing portal:

- this is a dormant Polar flow and is not exposed by the current manual-invoicing frontend
- backend endpoint: `POST /api/billing/portal`
- the endpoint requires auth, creates a short-lived Polar customer session, and returns `portalUrl`
- users can manage billing, payment details, and cancellation through Polar
- customers must have a Polar customer associated with their app user ID, which is created by checkout via `external_customer_id`

Public page view counts:

- `project_view_counts` stores one total counter per project plus `last_viewed_at`
- active `GET /api/public/{slug}` requests increment the project count once per request
- missing or disabled public pages do not increment the count
- language switching is client-side and does not increment counts
- private project list/detail API responses include `viewCount` and `lastViewedAt` for future dashboard display

Admin overview:

- backend endpoint: `GET /api/admin/overview`
- frontend route: `/admin/overview`
- only active `admin` entitlement users can access the metrics endpoint
- metrics include total accounts, total views, and account counts by current tier (`none`, `admin`, `free`, `standard`, `plus`)

Owner client management:

- active `admin` entitlement is the only owner/admin gate
- manual billing profiles grant the existing `plus` entitlement so assigned Image and Digital Menus remain editable; accepting additional transfers does not overwrite an existing entitlement
- manually granted entitlements take precedence over dormant Polar webhook updates
- invoice PDFs are limited to 10 MB, stored privately, and streamed only through authenticated endpoints
- local private invoices default to `data/private-invoices` under the API content root; set `PrivateInvoices__RootPath` to a persistent mounted directory in production
- private R2 storage uses a separate non-public bucket and credentials; it never uses `Storage__R2__PublicBaseUrl`

```bash
PrivateInvoices__Provider=R2
PrivateInvoices__R2__AccountId=your-cloudflare-account-id
PrivateInvoices__R2__AccessKeyId=your-private-r2-access-key-id
PrivateInvoices__R2__SecretAccessKey=your-private-r2-secret-access-key
PrivateInvoices__R2__BucketName=your-private-invoice-bucket
```

Project invitation email:

- SMTP must be configured before an invitation can be created; an unconfigured sender returns `503` and no raw token is returned by the API
- `Auth__FrontendBaseUrl` is used to build `/invitations/{token}` links

```bash
Smtp__Host=smtp.example.com
Smtp__Port=587
Smtp__Username=your-smtp-user
Smtp__Password=your-smtp-password
Smtp__FromAddress=no-reply@hostingqr.com
Smtp__FromName=HostingQr
Smtp__EnableSsl=true
```

Recommended local setup:

```bash
dotnet user-secrets --project src/HostingQr.Api set "GoogleAuth:ClientId" "your-google-client-id"
dotnet user-secrets --project src/HostingQr.Api set "GoogleAuth:ClientSecret" "your-google-client-secret"
dotnet user-secrets --project src/HostingQr.Api set "Auth:FrontendBaseUrl" "http://localhost:5173"
```

Google OAuth redirect URI for local development:

- `http://localhost:5115/api/auth/google/callback`

If Google credentials are still placeholders, `GET /api/auth/google` will now return `503` instead of attempting a broken sign-in.

Run locally:

```bash
npm run dev
```

If you want to run the backend by itself:

```bash
dotnet run --project src/HostingQr.Api
```

Railway deployment recommendation:

- set the service root directory to `backend`
- use the included `backend/Dockerfile` as the Railway builder
- the Docker container listens on port `8080`
- the app also honors Railway's `PORT` environment variable explicitly at runtime
- `Database__ConnectionString` may be either a standard Npgsql connection string or a Railway-style `postgres://` / `postgresql://` URL
- if `Database__ConnectionString` is not set, the app can also build a connection string from Railway `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, and `PGPASSWORD` variables
- Railway internal DB hosts such as `*.railway.internal` now default to `SSL Mode=Disable`; external/public hosts still default to `SSL Mode=Require`
- for persistent uploaded files on Railway, mount a volume and set `Storage__UploadsRootPath` to that mounted directory (for example `/data/uploads`)
- when using local private invoice storage, mount a private persistent volume and set `PrivateInvoices__RootPath` to it (for example `/data/private-invoices`)

Config note:

- localhost Postgres defaults now live only in `appsettings.Development.json`
- production no longer falls back to `127.0.0.1:5433`

Open Swagger:

- `http://localhost:5030/swagger` or the port shown by the app
