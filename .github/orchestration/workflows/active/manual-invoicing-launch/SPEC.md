# SPEC

## Scope

Remove customer-facing automated checkout behavior and align product documentation and legal copy with contact-based onboarding and owner-issued invoices.

## Affected Areas

- Pricing page plan selection and metadata
- Contact-page selected-plan notice
- Privacy Policy and Terms of Use
- README product direction and billing roadmap

## Technical Approach

- Replace the disabled checkout branch with direct contact navigation.
- Keep selected plan and billing cycle as contact query parameters and hidden form fields.
- Describe invoice and billing-record processing accurately in legal copy.
- Retain backend checkout/webhook code without exposing it in the customer flow.

## Assumptions

- The existing contact server action sends inquiries to the owner.
- The existing admin and account invoice tools remain the source of truth for manual billing.

## Risks

Dormant automated-payment code may require a separate cleanup if the product permanently rejects automated billing.
