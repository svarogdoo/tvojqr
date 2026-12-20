# HostingQr

HostingQr is a simple website for people who want to host images/files and share them through a QR code without buying or managing their own website.

The original use case is restaurants (menus), but the platform should work for any person or business that needs a quick QR-based landing page for documents or images.

## Product Vision

Users should be able to:

1. Sign in (Google login for now).
2. Upload images/files (for example menu images).
3. Choose a public name / URL ending.
4. Add multiple language versions of the same content.
5. Generate a QR code that points to their public page.
6. Print and place the QR code anywhere.
7. Choose between hosting an existing Image Menu or managing an editable Digital Menu.

Visitors who scan the QR code should land on a simple public page where they can:

1. View the uploaded content.
2. Switch between available languages.

## Core Idea

The app should become mostly autonomous:

- A user comes in, creates an account, and manages their content without manual admin work.
- The user controls their uploads and presentation from a simple dashboard/menu.
- The system generates and maintains the public URL + QR code automatically.
- The owner handles onboarding and invoicing manually while the platform stores plan access, billing schedules, and customer invoice documents.

## Current Direction (What We Are Building Toward)

### User Account & Access

- Authentication: Google sign-in (initial auth method).
- Each user has a private dashboard for managing their hosted content.

### User Dashboard (Simple Menu)

The dashboard should let users manage:

- Multiple projects from one account
- Posted image(s) / file(s)
- Language variants
- URL ending / slug (public page address)
- QR code generation and download/display
- Preview before publish/save

Projects use one of two formats:

- Image Menu: upload ordered menu images for each language and replace them when the menu changes.
- Digital Menu: manage translated sections, items, descriptions, prices, availability, and recurring serving times.

The intended control-panel flow is:

1. User signs in and lands on a dashboard listing all their projects.
2. User can open an existing project or create a new one.
3. Inside a project they can manage:
   - project name
   - one active slug
   - image uploads
   - language variants
   - preview before final save/publish
4. User saves changes and later retrieves the live project again from the dashboard.

### Pricing & Manual Invoicing

For the initial launch, HostingQr uses assisted onboarding and manual invoicing:

- Customers choose a tier and billing cycle, then send a contact request.
- The owner confirms requirements, sets up or transfers the menu, and activates the tier.
- The owner invoices customers directly on a monthly or annual schedule.
- Billing schedule and invoice documents are visible in the customer account.

The current product pricing is:

- Image Menu: EUR 7 monthly or EUR 70 annually.
- Digital Menu: EUR 12 monthly or EUR 120 annually.
- Annual billing includes two months free.
- A two-week free trial is available through the current contact-based onboarding flow.

Automated checkout and recurring payment collection are intentionally deferred until the manual launch flow has been validated with customers.

### Public Hosted Page

When someone visits the user’s public URL:

- They see the uploaded image/file content in a very simple layout.
- They can switch between languages if more than one is available.
- Digital Menus render structured sections and items, clearly show out-of-stock items, and automatically hide sections outside their configured serving times.

## MVP Scope (Recommended)

This is the minimum useful version to build first:

1. Google login
2. Dashboard listing multiple user projects
3. Project settings page for one selected project
4. Upload one or more images (menus/documents)
5. Save one unique URL slug per project
6. Random slug generation option
7. Preview changes before final save
8. Public page renders uploaded images
9. Basic language switching (at least 2 language versions)

Project settings MVP should include:

- project name
- slug field with availability checking
- random slug generator button
- image upload section
- language-specific upload support
- preview before final save

Because users are authenticated in the dashboard flow, project creation should not require asking for email again.

New projects remain frontend-only drafts until Save. Unsaved draft work is intentionally lost on refresh or tab close.

## Post-MVP / Future Enhancements

- Support more file types (PDFs, docs)
- Better content organization (multiple sections/pages)
- QR code customization (size, format, branding)
- Analytics (scan count, last visit, top language)
- Expiration / temporary links
- Domain mapping (user connects their own domain later)
- Admin moderation / abuse controls
- Billing / paid tiers (storage, traffic, advanced features)
- Invoicing / receipts / tax handling (depending on market)

## Suggested Data/Feature Model (Guidance)

This is not a strict schema yet, but a useful implementation reference:

- User
- Project/Profile (the hosted page owner identity)
- Slug (public URL ending)
- Language Variant (e.g. `en`, `hr`, `de`)
- Asset/File (image or document upload)
- QR Code record (generated URL + asset metadata if stored)
- Subscription
- Plan/Tier
- Payment/Billing event (for audit/history)

## UX Principles (Guidance)

- Keep onboarding short and obvious.
- Minimize technical language for non-technical users.
- Make the “Get my QR code” action the main goal.
- Keep the public page fast and simple.
- Make language switching visible and easy on mobile.

## Technical Implementation Priorities (Guidance for Future Changes)

When implementing new features, prioritize in this order:

1. End-to-end user flow (login -> upload -> slug -> QR -> public page)
2. Reliable file hosting and URL generation
3. Simple content management UX
4. Billing foundation (subscriptions + tier enforcement)
5. Language support
6. Automation and quality-of-life improvements

## TODO (Based on Current Code + Product Direction)

This TODO reflects the current codebase state and the target HostingQr product described above.

Status markers for tasks:

- `[DONE]` completed
- `[PARTIAL]` started but needs another pass
- `[DEFERRED]` intentionally postponed
- No marker = not started yet

### 1. Front Page (Marketing / Landing)

[DONE] 1.1 Rework landing page copy from manual service/agency messaging to self-service SaaS messaging.
[DONE] 1.1.a Update hero text to explain upload -> slug -> QR flow.
[DONE] 1.1.b Update CTA labels to match account/signup flow instead of manual submission.
[DONE] 1.1.c Align examples/services sections with actual MVP features.
[DONE] 1.2 Replace placeholder contact behavior with validated email handling on the `/contact` route.
[DONE] 1.3 Add pricing section on front page (even if prices are "coming soon" initially).
[DONE] 1.3.a Show planned tiers and key differences.
[DONE] 1.3.b Add billing/subscription CTA.
[DONE] 1.3.c Replace generic tiers with Image Menu and Digital Menu pricing plus a separate two-week trial prompt.
[DONE] 1.3.d Restyle pricing with a compact localized title as a concise static editorial extension of the landing-page visual language.
[DONE] 1.3.e Reduce pricing to three scannable plan differences and align its cream/sage panels with the homepage.
[DONE] 1.4 Improve navigation for product app flow.
[DONE] 1.4.a Add clear links for authentication, project access, and pricing.
[DONE] 1.4.b Keep current multilingual language switch but ensure labels remain consistent.
[DONE] 1.4.c Limit the language switch to English, Italian, Spanish, and Croatian.
[DONE] 1.4.d Add accessible mobile navigation for services, pricing, contact, and WhatsApp.
1.5 Front-page polish/fixes.
1.5.a Review mobile spacing/overflow on hero image crop.
1.5.b Check accessibility (button labels, focus states, heading order).
[DONE] 1.5.c Simplify the homepage by removing examples and contact, then add a short story section.
[DONE] 1.5.d Make the page shell fill to the footer so no extra background shows below it.
[DONE] 1.5.e Replace the hero and comparison sections with a mobile-first branching product journey.
[DONE] 1.5.f Present the split product journey as a localized five-step setup story, ending with a ready-in-days contact CTA.
[DONE] 1.5.g Keep every product-journey step vertically centered when switching cards.
[DONE] 1.5.h Add a handwritten looping arrow cue and keep the question-to-steps spacing responsive across mobile, laptop, and large desktop displays.
[DONE] 1.5.i Optically center the taller third and fourth product-journey steps on mobile.
[DONE] 1.5.j Give each mobile journey step a longer scroll dwell and an accessible progress navigator.
[DONE] 1.5.k Replace the scroll-driven journey with a static five-step timeline connected between content blocks without crossing text.
[DONE] 1.5.l Highlight that initial translation assistance is free across every localized homepage journey.
[DONE] 1.5.m Add a concise, localized, product-accurate "Why HostingQr?" section before the family-run business section.
[DONE] 1.5.n Match the free-translations emphasis to the existing sage homepage highlight treatment.

### 2. UI Redesign / Visual System

[DONE] 2.1 Redesign the visual direction so the product feels smoother and more polished.
[DONE] 2.1.a Define a softer/smoother color palette (brand colors, neutrals, success/error states).
[DONE] 2.1.b Replace harsh/high-contrast combinations where they feel rough.
[DONE] 2.1.c Document palette usage rules (primary action, secondary action, surfaces, borders).
[DONE] 2.1.d Give the shared footer a distinct deep-sage surface with accessible warm-light text.
[PARTIAL] 2.2 Improve typography and spacing consistency across the app.
[PARTIAL] 2.2.a Define heading/body/button text styles.
[PARTIAL] 2.2.b Standardize spacing scale for sections/cards/forms.
[PARTIAL] 2.2.c Normalize border radius and shadow styles.
2.3 Create consistent component styling patterns.
[PARTIAL] 2.3.a Buttons (primary/secondary/ghost/destructive).
[DONE] 2.3.b Form fields (inputs, labels, hints, errors).
[DONE] 2.3.c Use shared snackbar and confirmation patterns for feedback and destructive actions.
[PARTIAL] 2.4 Mobile-first visual polish pass.
[DONE] 2.4.a Check landing page sections for spacing and overflow.
[DONE] 2.4.b Check create/upload flow form readability on smaller screens.
[DONE] 2.4.c Check public slug page readability on mobile.
[DONE] 2.4.d Check dashboard and project settings responsiveness on mobile.
[DONE] 2.4.e Fix project editor overflow on narrow screens.
[DONE] 2.4.f Compact account and project settings, remove redundant copy/actions, and keep editing usable down to 320px.

### 3. Account-Based Product Onboarding

[DONE] 3.1 Replace the former manual file-intake flow with authenticated project creation.
[DONE] 3.1.a Add Google authentication entry points.
[DONE] 3.1.b Keep project drafts client-side until the user explicitly saves.
[DONE] 3.2 Support authenticated image uploads in the project editor.
[DONE] 3.2.a Keep multi-file preview and remove-file behavior.
[DONE] 3.2.b Validate file type, file size, and request file count.
[DONE] 3.2.c Show user-facing validation and save feedback.
[PARTIAL] 3.3 Add language-aware content management to onboarding/dashboard.
[DONE] 3.3.a Let user assign files to language variants.
[DONE] 3.3.b Let user set default language.
3.4 Add slug setup UX.
3.4.a Validate slug format in UI.
3.4.b Check slug availability.
3.4.c Explain final URL before publish.

### 4. Contact Email Handling

[DONE] 4.1 Send pricing and onboarding inquiries through the validated `/contact` server action.
[DONE] 4.2 Add attachment limits, file-signature validation, and honeypot protection.
[DONE] 4.3 Handle missing email configuration and delivery failures with user-facing errors.
[DONE] 4.4 Reframe the localized contact page around sending existing material and receiving a prepared menu by email.
[DONE] 4.5 Align the contact page with the homepage palette, typography, ambient shapes, and concise content rhythm.

### 5. Public Hosted Page (`/[slug]`)

[DONE] 5.1 Load public projects from the backend by slug instead of hardcoded demo data.
[DONE] 5.2 Implement real language switching on public pages.
[DONE] 5.2.a Public page currently reads language store but does not render per-language assets/content yet.
[DONE] 5.2.b Show only languages available for that page.
5.3 Support more than one asset/file per hosted page.
5.3.a Image gallery / multi-page menu display.
5.3.b PDF display/download behavior (if included in MVP).
[PARTIAL] 5.4 Improve public page UX.
[DONE] 5.4.a Better empty/not-found states (brand-consistent and localized).
[DONE] 5.4.b Mobile-first reading experience for menus/documents.
[DONE] 5.4.c Optional file title/description display.
[DONE] 5.4.d Render saved default-language images on the public slug page.
[DONE] 5.4.e Show a distinct disabled-project state with a path back to HostingQr.
[DONE] 5.5 Support separate Image Menu and Digital Menu public experiences.
[DONE] 5.5.a Render translated Digital Menu sections, items, descriptions, and prices.
[DONE] 5.5.b Omit out-of-stock Digital Menu items and sections left empty by availability filtering.
[DONE] 5.5.c Hide timed sections outside recurring serving hours using the restaurant timezone.
[DONE] 5.5.d Format numeric Digital Menu prices using the menu currency while preserving custom price text.
[DONE] 5.5.e Keep newly added empty Digital Menu languages private until translated names are saved.
[DONE] 5.5.f Display an optional restaurant cover image in a responsive Digital Menu header.
[DONE] 5.5.g Smoothly highlight and horizontally center the active Digital Menu section in the sticky public navigation while scrolling.

### 6. Authentication & User Dashboard (Core Missing Product Layer)

6.1 Add authentication (Google login first).
[DONE] 6.1.a Session handling
[PARTIAL] 6.1.b Route protection for dashboard/pages
[DONE] 6.1.c Sign out flow
[PARTIAL] 6.2 Build initial dashboard.
[DONE] 6.2.a List user hosted pages/projects
[PARTIAL] 6.2.b Create new hosted page/project
[DONE] 6.2.b.1 Keep new project in frontend draft state until explicit save.
[DONE] 6.2.b.2 Require an Image Menu or Digital Menu choice before new-project settings.
[DONE] 6.2.c Open a specific project from the project list
[DONE] 6.2.d Edit project name
[DONE] 6.2.e Edit one active slug per project
[DONE] 6.2.e.1 Group language selection into a navigation dropdown.
[DONE] 6.2.e.2 Add an auth-aware user menu with projects/sign-out or sign-in actions.
[DONE] 6.2.e.3 Auto-check slug availability after typing pauses.
[PARTIAL] 6.2.f Manage uploads
[DONE] 6.2.f.1 Add quick public-view access from dashboard project rows.
[DONE] 6.2.f.2 Show project status in the dashboard list.
[DONE] 6.2.f.3 Stage asset add/remove changes in the editor until explicit save.
[DONE] 6.2.f.4 Warn before leaving the project editor with unsaved changes.
[DONE] 6.2.f.5 Reorder saved images from the project editor.
[DONE] 6.2.f.6 Add a mobile-first Digital Menu editor for sections, items, prices, translations, availability, ordering, and schedules.
[DONE] 6.2.f.7 Separate Digital Menu general settings and content editing into focused mobile-friendly tabs.
[DONE] 6.2.f.8 Add compact menu currency and browser-detected restaurant timezone controls.
[DONE] 6.2.f.9 Align newly added Digital Menu controls with the neutral and muted-sage visual system.
[DONE] 6.2.f.10 Make section translations explicit per language and provide a browser-supported timezone selector with city and live local time.
[DONE] 6.2.f.11 Move language management into a shared Menu Editor toolbar and add a focused Image Menu editor tab.
[DONE] 6.2.f.12 Support default-language changes, safe immediate language removal, and touch-friendly Image Menu ordering from the editor toolbar.
[DONE] 6.2.f.13 Upload, replace, and remove a language-independent Digital Menu cover image from General Settings.
[DONE] 6.2.f.14 Show structured inline feedback and safely handle empty API responses for Digital Menu language and save failures.
[DONE] 6.2.f.15 Add an admin-only manual JSON export/import workflow for translating Digital Menu text with an external local AI subscription.
[DONE] 6.2.f.16 Simplify the Digital Menu editor into a flatter, quieter interface with compact accessible translation controls.
[DONE] 6.2.g Manage languages
[DONE] 6.2.g.1 Add/remove language sections in the project editor.
[DONE] 6.2.g.2 Upload images into a selected language section.
[DONE] 6.2.g.3 Make each language box editable with a collision-safe selector and remove the separate default-language card.
[DONE] 6.2.g.4 Persist non-default language section edits by loading the project language baseline on open.
[DONE] 6.2.h Preview project changes before final save
[DONE] 6.2.h.1 Add an eye preview button beside the project title in the editor.
[PARTIAL] 6.2.i View/download QR code
6.2.j If the user has no projects yet, show a clear empty state instead of a generic load/error message.
[DONE] 6.2.k Choose a public page background color from project settings.
6.3 Define first account model decisions.
6.3.a [DECIDED] One user can manage multiple projects
6.3.b Owner profile display name

### 7. File Storage & Hosting Infrastructure

[PARTIAL] 7.1 Replace email attachments as "storage" with real file storage provider.
[DONE] 7.1.a Choose storage backend (Cloudflare R2).
[DONE] 7.1.b Implement upload pipeline from authenticated users.
[PARTIAL] 7.1.c Save metadata (file type, size, language, order).
[DEFERRED] 7.1.d Convert uploaded images to a compressed safe web format (`.webp`) when an actively maintained, production-licensed image processor is selected.
[DEFERRED] 7.1.d.1 Skip WebP conversion for images under 500 KB and keep WebP only when it saves at least 15%.
[DONE] 7.1.d.2 Remove the vulnerable image-processing dependency and validate JPG, PNG, WebP, and GIF signatures before preserving originals.
[DONE] 7.1.e Prefer R2 automatically when configured so production uploads resolve from durable object storage.
[DONE] 7.1.f Store R2 object keys in Postgres while returning direct R2 public URLs to the frontend.
7.2 Add file lifecycle management.
[PARTIAL] 7.2.a Delete/replace uploads
7.2.b Versioning strategy (optional later)
7.2.c [PARTIAL] Storage cleanup when content is removed
[PARTIAL] 7.2.d Support multiple images per project and per language variant.
[DONE] 7.2.d.1 Persist saved image display order per project.
7.2.e Use a custom R2 asset domain for production image URLs, e.g. `assets.hostingqr.com` via `Storage__R2__PublicBaseUrl`.
7.3 Enforce limits (especially once billing exists).
7.3.a [DONE] Enforce a 10 MB maximum per authenticated menu image.
7.3.b Max total storage
7.3.c [DONE] Restrict authenticated uploads to validated JPG, PNG, WebP, and GIF files.
7.3.d [DONE] Limit authenticated upload requests to 10 images.

### 8. QR Code Generation

8.1 Add QR code generation for each published slug.
[DONE] 8.1.a Generate QR from final public URL
[DONE] 8.1.b Display in project dashboard/editor
[DONE] 8.1.c Download/export (PNG/SVG)
8.1.d Add QR styling presets and color controls
8.2 Decide QR storage strategy.
8.2.a Generate on demand vs persist generated assets
8.3 Add QR regeneration rules if slug changes.

### 9. Billing, Pricing & Manual Invoicing

[DONE] 9.1 Define plan structure and pricing amounts.
[DONE] 9.1.a Tier names
[PARTIAL] 9.1.b Feature limits (projects and languages enforced; storage, traffic, file types remain)
[PARTIAL] 9.1.c Free tier and/or free trial policy
[DONE] 9.1.d Increase Digital Menu pricing to EUR 12 monthly or EUR 120 annually.
9.2 [DEFERRED] Integrate an automated recurring payments provider after validating the manual billing model.
[DONE] 9.2.a Route paid-plan interest to the contact form with the selected plan and billing cycle.
[DONE] 9.2.b Show billing schedules and owner-uploaded invoices in the customer account.
9.2.c [DEFERRED] Activate subscription webhooks only if automated payments are introduced later.
[PARTIAL] 9.3 Add billing status to dashboard.
[DONE] 9.3.a Current plan
9.3.b [DONE] Next manual invoice date
9.3.c Payment status / overdue invoice warnings
[PARTIAL] 9.4 Implement plan enforcement.
[DONE] 9.4.a Block/limit actions when user exceeds tier
9.4.a.1 [DONE] Enforce project count and language count by tier.
9.4.a.2 Enforce uploaded file count, storage, traffic, and file-type limits by tier.
9.4.b Grace period behavior after failed payment
9.4.c Downgrade handling when usage exceeds new tier
[DONE] 9.5 Add a pricing contact form that emails inbound requests.
[DONE] 9.5.a Name and email required
[DONE] 9.5.b Optional file upload for hosted content
[DONE] 9.5.c Optional multiple-language request details
[DONE] 9.5.d Success confirmation after submission
[DONE] 9.5.e Validate contact text, email, file count, size, MIME type, and file signatures before sending.

### 10. Data Model & Backend Foundation

[PARTIAL] 10.0 Scaffold the `.NET` backend foundation.
[DONE] 10.0.a Create backend solution and layered project structure.
[DONE] 10.0.b Add Swagger/OpenAPI and a simple backend smoke-test endpoint.
[DONE] 10.0.c Add Dapper/Npgsql foundation without EF.
[PARTIAL] 10.1 Introduce a database for users/projects/assets/subscriptions.
[DONE] 10.1.a Users
[DONE] 10.1.b Projects/hosted pages (one user -> many projects)
[DONE] 10.1.c Slugs (one active slug per project)
[DONE] 10.1.c.1 Persist per-project public page background color.
[DONE] 10.1.d Language variants
[PARTIAL] 10.1.e Assets/files
[DONE] 10.1.h Project menu type and structured Digital Menu categories, items, translations, and schedules.
10.1.f Subscriptions/plans
10.1.g [DEFERRED] Add provider billing-event handling only when automated payments are introduced.
[PARTIAL] 10.2 Build server-side CRUD endpoints/actions for dashboard operations.
[DONE] 10.2.a List projects for the current user dashboard
[DONE] 10.2.b Create a new project
[DONE] 10.2.c Fetch one project for editing/settings
[PARTIAL] 10.2.d Save project settings and uploads
[DONE] 10.2.d.1 Save project name and slug settings
[DONE] 10.2.d.2 Upload default-language image assets
[DONE] 10.2.d.3 Preserve project form state during upload/save attempts
[DONE] 10.2.d.4 Update project status and delete a project
[DONE] 10.2.d.5 Add/remove project language variants and upload assets per language.
10.2.e Preview project before final save/publish
[DONE] 10.2.f Add transactional Digital Menu read/save endpoints and a focused item-availability endpoint.
[PARTIAL] 10.3 Add slug uniqueness checks and conflict handling.
[DONE] 10.3.a Check custom slug availability
[DONE] 10.3.b Generate a random unique slug
[DONE] 10.3.c Enforce one active slug per project
[DONE] 10.3.d Debounce project-editor slug availability checks.
10.4 Add audit/logging for important state changes (publish/unpublish, billing changes).

### 11. Localization / Translation System

[DONE] 11.1 Keep shared shell translations focused on active navigation and footer copy.
11.2 Ensure consistency and proofreading across all languages.
11.2.a Fix wording/typos in current translations.
[DONE] 11.2.b Standardize "HostingQr" casing (`HostingQr` vs `HostingQR`).
11.3 Persist user language preference (app UI), not only in-memory store.
[DONE] 11.4 Support direct marketing homepage language links with the short `?l=hr` query parameter.

### 12. Quality, Security & Operations

[PARTIAL] 12.1 Add form/file validation on both client and server for all upload flows.
[DONE] 12.1.a Slug format validation
[DONE] 12.1.b Random slug generation validation/path coverage
[DONE] 12.1.c Image-only upload validation for MVP
[DONE] 12.1.e Reusable snackbar feedback for save/upload outcomes
[DONE] 12.1.f Reusable confirmation modal for destructive actions
[DONE] 12.1.g Unsaved-change warning for project editor navigation/refresh.
12.1.d [DONE] Per-language upload validation
12.2 Add abuse protection.
12.2.a Rate limiting
[PARTIAL] 12.2.b Spam protection
12.2.b.1 [DONE] Add a contact-form honeypot and strict anonymous attachment limits.
12.2.c File scanning policy (if needed)
12.2.d Scope dependent-data deletion by project owner before removing project assets or slugs.
12.3 Add tests for core flows.
12.3.a Slug validation
[DONE] 12.3.b Upload validation
12.3.c Public page rendering by slug
12.3.d [DEFERRED] Add billing webhook coverage with a future automated payment provider.
[DONE] 12.3.e Verify local public Image/Digital Menu rendering, language switching, disabled/missing states, pricing contact, and protected-page browser flows.
12.4 Add environment setup documentation.
[DONE] 12.4.a Auth env vars
[DONE] 12.4.a.1 Backend Google auth supports user-secrets / env-based local configuration.
12.4.b [DONE] Storage env vars
12.4.c [DONE] Manual invoice storage env vars
12.4.d [DONE] Contact and invitation email env vars
[DONE] 12.4.e Verify local PostgreSQL, migrations, backend, frontend, Google auth entry, and protected-route baseline.
[DONE] 12.4.f Add a production runbook for Netlify, Railway, PostgreSQL, R2, email, Google OAuth, smoke tests, and rollback.
[PARTIAL] 12.5 Add monitoring/error tracking for production.
12.5.a [DONE] Add database and migration-aware `/api/ready` readiness checks.
12.5.b [DONE] Restrict Swagger to development and return generic production exception responses with HSTS enabled.
[DONE] 12.5.c Add a dependency-free production smoke command for public routes, readiness, migrations, auth boundaries, and OAuth configuration.
[DONE] 12.6 Upgrade the backend, tests, and production container from .NET 9 to .NET 10 LTS.
12.7 Upgrade to SvelteKit 3 after compatibility validation; the current 2.x line has unresolved npm audit advisories without a non-breaking fix.

### 13. Local Developer Workflow

[DONE] 13.1 Retire the per-change Markdown orchestration system after it proved duplicative and difficult to keep current.
[DONE] 13.1.a Keep planning and approval requirements in `AGENTS.md` and the active conversation.
[DONE] 13.1.b Keep durable product, operational, and backend decisions in their existing source-of-truth documents and use Git history for completed implementation details.

[DONE] 13.2 Restructure the workspace for clearer frontend/backend/tooling separation.
[DONE] 13.2.a Move the Svelte app into `frontend/`.
[DONE] 13.2.b Keep repository collaboration rules in `AGENTS.md`.
[DONE] 13.2.c Keep the `.NET` product backend in `backend/`.

### 14. Analytics

[PARTIAL] 14.1 Track public page views.
[DONE] 14.1.a Count active public page loads per project.
[DONE] 14.1.b Display view counts in the dashboard project list.
14.1.c Add unique visitor, language, and time-window analytics later if needed.
[DONE] 14.2 Add privacy-first external acquisition analytics.
[DONE] 14.2.a Configure cookie-free Cloudflare Web Analytics without a consent popup.
[DONE] 14.2.b Track public landing pages and standard referral sources without measuring private or customer routes.
[DONE] 14.2.c Document Cloudflare analytics configuration and privacy disclosure.
[DONE] 14.2.d Add consent-gated Google Tag Manager on public marketing/legal pages with localized privacy controls.

### 15. Admin

[DONE] 15.1 Add an admin-only overview page.
[DONE] 15.1.a Show total accounts, total views, and account counts by tier.
[DONE] 15.2 Add owner-only client and menu management.
[DONE] 15.2.a Show all clients with menu types, joined date, billing cycle, and invoice dates.
[DONE] 15.2.b Let the owner view and edit every menu while clients remain limited to their own menus.
[DONE] 15.2.c Let the owner invite a client by email and securely transfer a completed menu.
[DONE] 15.2.d Add owner-managed monthly/annual billing profiles and private invoice uploads.
[DONE] 15.2.e Show read-only billing details and invoice links in client account settings.

### 16. Search Visibility

[DONE] 16.1 Add technical SEO for the public marketing site.
[DONE] 16.1.a Add canonical metadata, social previews, robots directives, and a sitemap.
[DONE] 16.1.b Add accurate `Organization`, `WebSite`, and `SoftwareApplication` structured data.
[DONE] 16.1.c Keep account, dashboard, admin, and customer slug pages out of search results.
[DONE] 16.1.d Keep crawlable homepage explanations aligned with Google Search, AI Overviews, and AI Mode guidance.
16.2 Configure Google Search Console after deployment.
16.2.a Verify the `hostingqr.com` domain property and submit `/sitemap.xml`.

## Open Questions (To Decide Later)

- [DECIDED] Cloudflare R2 hosts production uploads.
- Will public pages support only images first, or PDFs too in MVP?
- What slug rules should apply (length, allowed characters, uniqueness)?
- Should QR codes be stored permanently or generated on-demand?
- [DECIDED] Authenticated menu images are limited to 10 MB each and 10 files per request; contact attachments are limited to 8 MB each, 5 files, and 20 MB total.
- [DEFERRED] Reintroduce WebP conversion only with an actively maintained image processor that is licensed for production use.
- Should preview changes be a temporary draft view or a fully generated unpublished public page?
- [DEFERRED] Which payment provider should be used if automated payments are introduced later?
- What storage, upload-count, and traffic limits should supplement the current one-project/three-language plan limits?
- [DECIDED] Offer a two-week free trial through contact-based onboarding initially.
- How should failed payments affect hosted pages (grace period, soft lock, unpublish)?
- What happens on downgrade if usage exceeds the lower tier limits?

## Development Note

Use this README as the working product brief when planning changes. If the product direction changes, update this file first so implementation stays aligned.

## Local Development

Production deployment and launch checks are documented in [`PRODUCTION.md`](PRODUCTION.md).

Install the .NET 10 SDK before running the backend locally. Docker is required for the local PostgreSQL service.

```sh
npm install
npm run dev
```

This starts both:

- local PostgreSQL in Docker
- frontend Svelte app
- backend ASP.NET Core API

Local Docker PostgreSQL is exposed on port `5433` to avoid conflicts with any existing local Postgres already using `5432`.

You can also run them separately:

```sh
npm run dev:db
npm run dev:frontend
npm run dev:backend
npm run dev:down
```

Frontend local env:

```sh
cp frontend/.env.example frontend/.env
```

Production frontend env should set:

```text
PUBLIC_API_BASE_URL=https://api.hostingqr.com
PUBLIC_SITE_URL=https://hostingqr.com
PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN=your-32-character-site-token
PUBLIC_GOOGLE_TAG_MANAGER_ID=GTM-W5NQN7P5
```

HostingQr includes its public Cloudflare Web Analytics site token by default. `PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN` is an optional override and is not a secret.

HostingQr also includes the public Google Tag Manager container ID `GTM-W5NQN7P5` by default. `PUBLIC_GOOGLE_TAG_MANAGER_ID` is an optional override and is not a secret. GTM loads only after optional analytics consent on public marketing/legal pages. Configure and publish a GA4 Google tag inside the container before expecting Google Analytics data.

To configure free Cloudflare Web Analytics for the Netlify-hosted frontend:

1. Open Cloudflare Dashboard > Web Analytics and add `hostingqr.com`.
2. Copy the token from the manual JavaScript snippet Cloudflare provides.
3. If the token changes later, add the replacement to Netlify as `PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN`.
4. Remove the obsolete `PUBLIC_GA_MEASUREMENT_ID` variable from Netlify.
5. Redeploy the frontend.

## Search Console

After deploying the SEO routes:

1. Create a domain property for `hostingqr.com` in Google Search Console.
2. Verify ownership with the DNS record Google provides.
3. Submit `https://hostingqr.com/sitemap.xml`.
4. Inspect `https://hostingqr.com/` and request indexing.
5. Use Search Console's Web performance report for queries, impressions, clicks, and traffic that may include Google AI features.

Cloudflare Web Analytics remains cookie-free and always measures only public marketing/legal routes. Consent-based Google Tag Manager can supplement it with GA4 campaign and conversion reporting; private dashboard and customer paths are not measured by either integration.

## Build

```sh
npm run build
npm run preview
```

Run the anonymous, non-mutating production checks after a deployment:

```sh
npm run smoke:production
```
