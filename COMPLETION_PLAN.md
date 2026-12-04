# Platable Eats: completion plan

> Prepared 4 December 2026. Target: 31 January 2027. This is a proposed scope, not a claim of completion or a guarantee of delivery. Check the latest branch and update this checklist as work progresses.

## Release objective

Extend the existing Java/Spring Boot restaurant ordering demo into a polished restaurant reservation and staff-management demo.

## Audit baseline

Existing Java 17/Spring Boot/PostgreSQL application, vanilla JS/CSS frontend, menu/checkout/order/table/reservation APIs, staff HTTP Basic security, integration tests and mobile Playwright smoke workflow. The audited reservation service persists a request without an explicit overlap check. Main CI and mobile regression passed on 23 November 2026.

Start by inspecting:
- `pom.xml`
- `src/main/java/com/plateable/service/ReservationService.java`
- `src/main/java/com/plateable/config/SecurityConfig.java`
- `src/main/resources/static/`
- `src/test/java/com/plateable/integration/`
- `scripts/mobile_checkout_smoke.cjs`

## Implementation checklist

### 1. Baseline and preserve design

- [ ] Run Maven and existing mobile smoke checks; document current ordering and reservation endpoints and UI.
- [ ] Preserve landing animation, mobile basket and checkout behavior; capture before/after screenshots using fictional data.

**Acceptance criteria:** Existing order lifecycle and mobile checkout tests remain green.

### 2. Reservations and availability

- [ ] Define reservation duration, table capacity, restaurant hours, timezone, status and cancellation rules; reuse existing entities/controllers where practical.
- [ ] Implement conflict-safe booking with transactional locking or database constraints and deterministic IDs. Validate capacity, time and overlapping bookings; return clear conflict errors.
- [ ] Add a customer-facing availability/booking UI; expose only narrowly scoped public endpoints, protect staff reads/updates and add abuse controls. Avoid returning guest data in public responses.

**Acceptance criteria:** Concurrent attempts cannot reserve the same table/time; invalid bookings are rejected; mobile customer booking works with fictional details.

### 3. Staff dashboard and QR menu

- [ ] Build staff views for orders, reservations and table status; implement authenticated status changes and enforce authorisation server-side.
- [ ] Add printable QR codes pointing to a stable public menu URL, optionally with non-sensitive table identifiers.
- [ ] Add a small demo-only loyalty feature if time remains; avoid real customer contact data, real payments and marketing messages.

**Acceptance criteria:** Staff can manage demo bookings/orders; unauthorised callers are denied; QR codes open the correct menu.

### 4. Release polish

- [ ] Run Java integration tests and Playwright desktop/mobile coverage for existing checkout, reservations and staff access.
- [ ] Update README, Swagger/API docs, screenshots, deployment notes and a short demo. Check whether the deployed frontend and backend endpoints actually work; avoid automatic production deployment.

**Acceptance criteria:** Reproducible setup, passing tests and a clearly labelled demo with no real payment collection.

## Verification commands

```sh
./mvnw test
# Read .github/workflows/mobile-checkout.yml for the exact mobile smoke setup.
```

## Out of scope for this release

Live payments, automated marketing, birthday campaigns, multi-restaurant tenancy, full CRM and framework rewrite.

## Copy this prompt into Codex

```text
You are helping me finish Platable Eats for my portfolio. Read COMPLETION_PLAN.md and the current repository instructions, README, tests, git status and relevant source files. Compare the plan against the actual current branch; do not repeat completed work. Start with the first incomplete phase only. Report the baseline and proposed files to change. Work on a feature branch, preserve existing behavior, and make small testable changes. Use installed skills only where useful: Agent Skills for engineering, Ponytail for simplicity, Graphify for architecture and Playwright for applicable browser checks. Do not install tools, use paid APIs, expose secrets, push, merge, deploy, change production data or perform destructive actions without my explicit approval. Use synthetic data and an isolated test environment. Run relevant tests, report exact commands and results (including failures or unavailable checks), update the checklist only for verified work, and explain your engineering decisions so I can learn. Stop after the phase and recommend the next step.
```

For later sessions: tell Codex to read this file again, review the current branch and continue from the first unchecked acceptance criterion. Never mark a task complete just because code exists.

## Definition of done

- [ ] The core workflow works from a fresh checkout using documented setup.
- [ ] Relevant automated tests pass and actual results are recorded.
- [ ] Known limitations and security/privacy considerations are documented.
- [ ] README, screenshots or demo accurately describe implemented functionality.
- [ ] No secrets, personal data or paid dependencies are needed for the portfolio demo.

## Progress log

| Date | Phase / commit | Tests and outcome | Next step |
| --- | --- | --- | --- |
| 2026-12-04 | Completion plan added | Implementation not started by this documentation change | Verify baseline |
