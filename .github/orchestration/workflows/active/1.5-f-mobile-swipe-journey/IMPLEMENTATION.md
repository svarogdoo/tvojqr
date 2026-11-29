# IMPLEMENTATION

## Planned Changes

- Consolidated the journey into five named setup stages.
- Added equal product and free-service halves.
- Changed mobile split stages to stacked horizontal cards with copy on the left and visuals on the right.
- Capped and centered desktop split cards so they no longer stretch through most of the viewport.
- Grouped Translations with QR Code and Google Maps with Easy changes to reduce empty screens.
- Added localized `Step X of 5` labels and setup-focused stage titles.
- Added the localized promise that setup can be completed in just a few days.
- Rebalanced the separate desktop opening so the main question sits lower and the first setup stage begins closer beneath it.
- Pulled the first product stage upward on mobile and compact mobile viewports to reduce the corresponding opening gap.
- Removed horizontal controls and the opening pricing button.
- Preserved deferred QR rendering, focus handoff, and reduced-motion fallback.
- Aligned Digital Menu terminology across all four journey translations.

## Files Touched

- `frontend/src/lib/components/ProductJourney.svelte`
- `frontend/src/lib/homepageCopy.ts`
- `README.md`
- `.github/orchestration/workflows/active/1.5-f-mobile-swipe-journey/*`

## Verification

- `npm run check --prefix frontend`: passed with 0 errors and 0 warnings.
- `npm run build --prefix frontend`: passed.
- Fresh production preview tested at 320x568, 390x844, and 1440x900.
- First two stages contain exactly two equal panels; stages three and four each contain two grouped cards.
- Mobile product cards render as two 296px-wide horizontal rows at 320px; desktop split cards remain equal and centered.
- Product and free-service cards were screenshot-reviewed on mobile and desktop after the responsive adjustment.
- Desktop opening spacing was tightened twice, reducing the subtitle-to-first-stage gap from about 226px to roughly 95px without changing mobile spacing.
- No horizontal progress controls or opening pricing link remain.
- English, Spanish, Italian, and Croatian fit at 320px without heading, card, scene, or page overflow.
- No body overflow was found at tested widths.
- Reduced-motion mode exposes all five stages in normal document flow.

## Notes

The rest of the landing page and all route behavior remain unchanged.
