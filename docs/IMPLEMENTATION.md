# Usly — Implementation Flow Log

Living document of product phases: prompts sent, assistant responses, features shipped, and commercial rationale.

Update this file at the end of every phase.

---

## How to use this document

After each phase:

1. Append a **Phase** section with date.
2. Record the **user prompt** (summary or key asks).
3. Record the **assistant response** (what was done / decisions).
4. List **features** with: why, benefits, money / billing potential.
5. Note follow-ups and explicit non-goals.

---

## Product snapshot

**Usly** — Event Invitation & RSVP Management SaaS (Persian-first, bilingual FA/EN, RTL/LTR, light/dark).

Approved visual identity (Phase 1): **Warm Stone + Wine**, bronze as restrained accent, semantic tokens as source of truth.

---

## Phase 0 — Project bootstrap awareness

### User prompt (summary)

Asked what is needed to run the project in development.

### Assistant response (summary)

Documented prerequisites (Node 22+, npm, Docker/Postgres), env vars, and scripts: `db:up` → `db:push` → `db:seed` → `dev`. Noted a Rolldown native-binding install issue and reinstall guidance.

### Features / capabilities noted

| Feature | Why | Benefits | Money / billing potential |
| --- | --- | --- | --- |
| Local Postgres via Docker Compose | Relational model for events, guests, roles, plans | Reliable local parity with production data shape | Indirect — correct data model underpins plan limits & entitlements |
| Seed admin from `.env` | Fast operator access | Shorter onboarding for founders/admins | Supports admin tooling that later manages billing/plans |

---

## Phase 1 — Design Foundation (approved)

### User prompt (summary)

1. Implement / review design foundation (tokens, themes, RTL/LTR).
2. Visual review only: screenshots of FA/EN × light/dark; palette & typography; no code changes; no Phase 2; no commits.

### Assistant response (summary)

- Confirmed semantic token architecture in `app/assets/css/tokens.css` (primitives → semantic light/dark → compat aliases).
- Captured homepage screenshots for all four locale/theme combinations.
- Documented palette mapping onto existing UI (burgundy/gold/parchment aliases).
- Called out gaps: status colors defined but unused on marketing UI; no focus-ring exercise in screenshots.

### Features delivered

| Feature | Why | Benefits | Money / billing potential |
| --- | --- | --- | --- |
| Semantic design tokens + light/dark | One source of truth for brand and SaaS chrome | Faster UI work, consistent themes, fewer one-off colors | Premium “polished invite” positioning supports higher ARPU vs generic form tools |
| FA RTL + EN LTR chrome | Core market is Persian; English expands TAM | Trust for Iranian hosts; export/ diaspora hosts | Wider addressable market without a second product |
| IRANSans (FaNum) typography | Correct Persian numerals & bilingual text | Professional invitation feel | Differentiator vs Canva-like tools that mishandle Persian |
| Compat aliases (`burgundy`, `gold`, …) | Keep shipping without rewriting every page | Low-risk migration | Speeds roadmap to paid features |

### Phase 1 status

**Approved** by product owner before Phase 2.

---

## Phase 2 — UI Component Library

### User prompt (summary)

Implement Phase 2 reusable accessible UI library (actions, forms, feedback, content). Audit first; do not duplicate; preserve pages; stay on approved tokens/identity; no new UI kit unless necessary.

**Additional ask:** Maintain an MD implementation-flow document: prompts, responses, and for every feature — why, benefits, money/billing potential. Update after each phase.

### Assistant response (summary)

**Audit**

- On disk, only `UiAppButton` and `UiAppField` existed under `app/components/ui/`.
- Pages used raw `<input>` / `<select>` inside `AppField` slots.
- No `reka-ui` / Lucide in current `package.json` → built native Vue + token utilities (no new UI library).

**Implemented** (`app/components/ui/` + `app/utils/ui.ts`)

- Actions: `AppButton`, `AppIconButton`, `AppSpinner`
- Forms: `AppInput`, `AppTextarea`, `AppSelect`, `AppCheckbox`, `AppSwitch`, `AppRadioGroup`, `AppRadio`, `AppField`
- Feedback: `AppBadge`, `AppAlert`, `AppEmptyState`, `AppSkeleton`, `AppSkeletonText`, `AppSkeletonGroup`
- Content: `AppCard`, `AppAvatar`
- Dev gallery: `/dev/ui` (noindex)
- Lightly migrated login, register, event create/list to the new primitives
- Kept `AppButton` `gold` variant for marketing CTAs

### Features delivered

| Feature | Why | Benefits | Money / billing potential |
| --- | --- | --- | --- |
| **AppButton** (primary/secondary/outline/ghost/danger/gold, sizes, loading) | All paid flows need clear CTAs (publish, upgrade, collect RSVP) | Consistent conversion UI; loading prevents double-charge / double-submit | Direct: upgrade & checkout buttons; publish gating behind plans |
| **AppIconButton + Spinner** | Dense panel chrome without clutter | Faster host workflows on mobile | Indirect: higher retention → lower churn on subscriptions |
| **Form controls + AppField** | Auth, event create, guest RSVP, billing forms share one a11y pattern | Fewer bugs; accessible FA/EN forms; faster feature shipping | Enables paid add-ons (custom fields, guest preferences) with less eng cost |
| **AppAlert / AppBadge (status tones)** | Communicate plan limits, payment failure, RSVP states | Trust and urgency without custom CSS | **High** — upgrade nags, past_due billing, quota badges drive expansions |
| **AppEmptyState** | Empty panel → create-first-event funnel | Clear activation path | Activation correlates with conversion to paid plans |
| **Skeletons** | Perceived performance while loading events/guests | Feels premium vs spinners alone | Supports “pro product” pricing narrative |
| **AppCard / AppAvatar** | Host panel identity & content grouping | Scalable UI for guests, co-hosts, vendors | Foundation for team seats / multi-host billing later |
| **`/dev/ui` gallery** | Visual QA for themes + RTL without polluting product IA | Faster design approval loops | Indirect — quality → fewer refunds/support costs |
| **IMPLEMENTATION.md flow log** | Founder wants prompt/response memory + commercial framing | Continuity across phases; prioritization by revenue impact | Meta: keeps roadmap aligned to monetization |

### Non-goals this phase

- No new third-party component library
- No redesign of marketing visual identity
- No complex combobox / date-picker / rich text (not needed yet)
- No Phase 3 work

### How to review

1. `npm run dev`
2. Open `http://localhost:4827/dev/ui` — toggle FA/EN and light/dark
3. Smoke auth + create event forms

---

## Upcoming (not started)

- Phase 3+ (as defined by product): likely host panel density, invitation editor, RSVP guest UX, plan/entitlement surfaces using this library.

---

## Engineering defaults (Cursor rules)

### User prompt (summary)

Make project Cursor rules so every developer / prompt on any machine defaults to: blank line between sibling template HTML blocks; TypeScript + best practices + architecture + design system; maintainable solutions; design patterns / clean / enterprise-ready code.

### Assistant response (summary)

Added always-on rules under `.cursor/rules/`:

- `usly-core-engineering.mdc` — TypeScript, clean/maintainable code, layered architecture, design tokens/UI library, IMPLEMENTATION.md process
- `vue-template-spacing.mdc` — one blank line between sibling blocks in Vue/HTML templates

These ship with the repo, so other machines cloning Usly inherit them automatically.

### Features / capabilities

| Feature | Why | Benefits | Money / billing potential |
| --- | --- | --- | --- |
| Shared Cursor rules in-repo | Consistent AI + human coding standards across contributors | Fewer style/architecture regressions; faster onboarding | Lower eng cost as team grows; fewer production bugs around billing/auth forms |
| Template spacing rule | Readable Vue markup at scale | Easier reviews and safer refactors of dense SaaS screens | Indirect — quality of host/guest UX surfaces |
| Enterprise maintainability defaults | Product will grow into plans, RSVP, multi-host | Avoid rewrite tax later | Protects ability to ship paid features without rewriting UI/domain layers |

---

## Changelog of this file

| Date | Change |
| --- | --- |
| 2026-12-10 | Created; logged Phase 0–2 |
| 2026-12-10 | Added Cursor engineering defaults section |
