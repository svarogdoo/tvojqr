# SPEC

## Scope

Restructure `ProductJourney.svelte` into five named vertical setup stages while preserving the split product choices and localized routes.

## Affected Areas

- Product journey markup, scroll state, visuals, and responsive styles.
- Journey product terminology in localized copy.
- README front-page task status.
- Workflow records.

## Technical Approach

- Use a tall relative scroll region containing a viewport-height sticky stage.
- Derive the active stage from native vertical scroll progress.
- Render product and free-service stages as two stacked horizontal cards on mobile.
- Render the same stages as two compact, equal side-by-side cards on desktop.
- Group Translations with QR Code and Google Maps with Easy changes to reduce empty stages.
- Add localized step labels, stage titles, and the final ready-in-days message.
- Use CSS crossfades and lightweight HTML visuals rather than video.
- Defer QR generation until shared stages approach.
- Render all five stages statically for reduced-motion users.

## Assumptions

- The original fork-and-merge structure is the intended product narrative.
- Native scrolling is preferable to custom touch or wheel handlers.

## Risks

- Very short viewports require compact row and visual sizing.
- Focus must move safely if scrolling hides a currently focused stage.
