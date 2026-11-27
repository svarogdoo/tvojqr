# SPEC

## Scope

Harden add-language response handling, make toolbar activation conditional on success, and add inline language feedback.

## Affected Areas

- Project editor language mutation
- Shared menu language toolbar
- Digital Menu editor prop forwarding
- Project endpoint regression coverage
- README task status

## Technical Approach

- Read failed responses as text and parse JSON only when content exists.
- Return a boolean result from the add-language callback.
- Activate the selected language only when the callback returns `true`.
- Pass a small feedback object into the shared toolbar and render an accessible error panel.
- Keep successful responses parsed as project detail and preserve existing state synchronization.

## Assumptions

The backend normally returns `{ message }` for validation and plan-limit conflicts, but infrastructure failures may return an empty or non-JSON body.

## Risks

Other project mutations still parse some error responses directly; this task is limited to the reported add-language path.
