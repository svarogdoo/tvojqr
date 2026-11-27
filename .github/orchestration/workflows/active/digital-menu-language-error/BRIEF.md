# BRIEF

## User-Facing Goal

When a language cannot be added, explain what happened in plain language directly beside the language controls and keep the editor in its last valid language.

## Success Criteria

- Empty or non-JSON error responses do not expose `JSON.parse` errors.
- A failed Spanish request does not select a nonexistent Spanish tab.
- The error box names the language, provides a useful reason or fallback, and is announced accessibly.
- Successful additions continue to show concise confirmation.

## UX Notes

Use a calm inline alert with a short title, explanatory copy, and an icon. Clear it when the user retries or succeeds.

## Risks Or Tradeoffs

An empty API response cannot provide the exact server reason, so the fallback must guide the user to retry without inventing a cause.
