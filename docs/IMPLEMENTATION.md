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

Full Phase 2 brief: production-ready reusable accessible UI library for Host Dashboard, Event Management, Invitation Builder, Public Invitation, and Admin. Audit first; use Phase 1 tokens; no business logic in primitives; playground at `/_dev/ui` + `/en/_dev/ui` excluded from production; responsive + a11y validation; update this doc; no Phase 3; no commits. Follow repo Cursor rules.

### Assistant response (summary)

**Audit (start of Phase 2)**

- Existing under `app/components/ui/`: only thin `AppButton` + `AppField` (then expanded mid-phase).
- Product pages used raw inputs inside `AppField` slots.
- No headless UI dependency in `package.json` → native Vue + semantic tokens.
- Design tokens in `tokens.css` / `main.css` left intact.

**Delivered**

- Full primitive set under `app/components/ui/` + shared helpers `app/utils/ui.ts`.
- Playground: `app/pages/_dev/ui.vue` → `/_dev/ui` (FA) and `/en/_dev/ui` (EN).
- Production exclusion via `pages:extend` hook (playground chunk absent from prod build) + `import.meta.prod` 404 guard.
- Migrated login, register, event create/list to library primitives without changing workflows.
- `AppButton` keeps `gold` as **marketing-compat only**; SaaS actions use Wine primary / stone secondary.

### Components created / updated

| Component | Path | Notes |
| --- | --- | --- |
| AppButton | `app/components/ui/AppButton.vue` | primary/secondary/outline/ghost/danger (+ gold compat); sm/md/lg; loading; leading/trailing slots; focus-visible; active |
| AppIconButton | `app/components/ui/AppIconButton.vue` | required `label`; sizes ~40–44px |
| AppSpinner | `app/components/ui/AppSpinner.vue` | status or `decorative` when parent owns a11y |
| AppField | `app/components/ui/AppField.vue` | label/hint/error/required; slot props `id` / `describedBy` / `invalid` |
| AppInput / AppTextarea / AppSelect | `app/components/ui/App*.vue` | `defineModel`; invalid + describedBy |
| AppCheckbox / AppSwitch / AppRadio(Group) | `app/components/ui/App*.vue` | keyboard + RTL-safe switch thumb |
| AppBadge / AppAlert | `app/components/ui/App*.vue` | tones: neutral/success/warning/danger/info |
| AppEmptyState / Skeletons | `app/components/ui/App*.vue` | loading & empty product states |
| AppCard / AppAvatar | `app/components/ui/App*.vue` | composition slots; image/initials/fallback |

### API conventions

```vue
<UiAppField label="Email" hint="…" error="…" required>
  <template #default="{ id, describedBy, invalid, required }">
    <UiAppInput
      :id="id"
      v-model="email"
      :described-by="describedBy"
      :invalid="invalid"
      :required="required"
    />
  </template>
</UiAppField>

<UiAppButton variant="primary" size="md" :loading="pending">
  Publish
</UiAppButton>
```

- Auto-import prefix: `Ui*` from `app/components/ui`.
- Prefer composition (slots) over large prop matrices.
- No billing/RSVP domain rules inside primitives.

### Design decisions

- Native controls over new UI kits (maintainability, bundle size).
- Semantic tokens only — no hardcoded palette hex in components.
- Bronze not used as general SaaS action color.
- Backward compatible: existing `variant="gold"` and wrapping-label `AppField` for raw inputs still work.

### Accessibility

- Focus-visible rings via `--usly-color-focus-ring`.
- Field hint/error wired through `aria-describedby`; errors use `role="alert"`.
- Icon buttons require `label`; switches expose `role="switch"` + `aria-checked`.
- Loading buttons set `aria-busy`; nested spinner is decorative.
- Global `prefers-reduced-motion` already in `main.css`.

### Validation results

| Check | Result |
| --- | --- |
| Overflow 320 / 375 / 390 / 430 / desktop | `overflowX: 0` on playground |
| FA RTL + EN LTR playground | Verified (`dir=rtl` / `ltr`) |
| Light + dark tokens on playground | Verified (e.g. dark bg `#100e0c`, primary `#a04d61`) |
| Login page smoke after migration | Loads; labeled required fields + primary CTA |
| `npm run build` | **Pass** |
| Playground in production output | **Excluded** (no `_dev` / playground chunk) |
| `nuxi typecheck` / `vue-tsc` | **Fail (pre-existing)**: `typescript@7` vs `vue-tsc` `./lib/tsc` export mismatch |
| Lint / unit tests | **N/A** — no lint/test scripts in `package.json` |

### Known limitations

- No lint/test toolchain yet.
- Typecheck blocked by dependency mismatch (pre-existing).
- No combobox / date picker / rich text (deferred).
- Some a11y snapshots mark native checkbox/radio as `readonly` (tooling quirk; controls remain interactive).
- Theme chrome icon button (~36px) is pre-existing `ThemeSwitch`, not `AppIconButton`.

### Deferred to later phases

- Invitation builder surfaces, dense host panel redesign, plan/billing UI composition, visual regression suite.

### How to review

1. `npm run dev`
2. `http://localhost:4827/_dev/ui` and `http://localhost:4827/en/_dev/ui`
3. Toggle FA/EN + light/dark; smoke `/login` and `/panel/events`

### Features delivered (commercial framing)

| Feature | Why | Benefits | Money / billing potential |
| --- | --- | --- | --- |
| AppButton (+ loading) | Publish / upgrade / RSVP CTAs | Prevents double-submit; consistent conversion UI | Direct checkout & plan upgrade actions |
| Form primitives + AppField | Auth, events, guests, billing forms | Accessible FA/EN; faster shipping | Custom fields / paid form add-ons later |
| Alert / Badge tones | Plan limits, past_due, RSVP states | Clear urgency without custom CSS | **High** — upgrade nags & quota badges |
| EmptyState + Skeletons | Activation & perceived performance | Smoother host first-run | Activation → paid conversion |
| Card / Avatar | Multi-host / guest identity UI | Scales panel density | Team seats billing foundation |
| `/_dev/ui` playground (prod-excluded) | Long-term visual QA | Safer refactors | Lower support/refund risk |

### Non-goals this phase

- No Phase 3 product features
- No new third-party component library
- No design-token redesign
- No git commit (per request)

### Phase 2 — Visual QA & browser validation

#### User prompt (summary)

Run real-browser visual/functional QA on `/_dev/ui` and `/en/_dev/ui` across FA RTL / EN LTR and light/dark. Interact with components (not screenshots only). Fix confirmed issues. Update this doc. Follow Cursor rules.

#### QA method

Cursor browser automation against local `npm run dev` (`http://localhost:4827`). Exercised clicks, fills, select, keyboard Space on switch, theme/locale toggles, DOM/a11y attribute checks, overflow measurements.

#### Findings → fixes

| Finding | Severity | Resolution |
| --- | --- | --- |
| Switch hit target ~24px | Warn → fixed | `AppSwitch` hit area raised to **44px** (`h-11`); track remains h-6; Space/Enter handled with `preventDefault` |
| Playground lacked disabled form demos | Warn → fixed | Added disabled input, checkbox, switch samples |
| Playground lacked avatar image / fallback | Warn → fixed | Added SVG data-URI image avatar + broken URL fallback → initials |
| EN LTR showed Persian digits via IRANSans FaNum | Error → fixed | `html[dir="ltr"]` uses Latin-friendly font stack in `main.css`; RTL keeps IRANSans FaNum |
| Synthetic CDP `KeyboardEvent` falsely reported switch Space failure | False positive | Real `browser_press_key` Space toggles correctly |
| A11y tree marks checkbox/radio `readonly` | Tooling quirk | No `readOnly` attribute in DOM; controls toggle normally |

#### Interaction results (passed)

- Buttons: variants/sizes/icons; loading `disabled`+`aria-busy`; disabled blocked
- Forms: input/textarea value retention; select change; checkbox/radio/switch toggle; disabled controls blocked
- Field: label association; hint `aria-describedby`; error `role="alert"` + `aria-invalid`
- Feedback: badge tones; alerts; empty state; skeletons present
- Content: card composition; avatar image + initials + fallback
- Themes: FA/EN × light/dark; tokens resolve (e.g. dark bg `#100e0c`, primary `#a04d61`)
- Overflow: none on playground desktop viewport during QA
- EN after font fix: `128 guests · 42 RSVPs` with Western digits; FA keeps Persian numeral copy + IRANSans

#### Remaining limitations (not blockers)

- Automation Tab did not always set `:focus-visible` in embedded Chromium (CSS rules present on components + global)
- No automated contrast-ratio lab suite yet
- FaNum vs Latin digit policy is direction-based; mixed FA sentences containing Latin digit strings still remapped under RTL (intended for Persian UI)

#### QA verdict

**Phase 2 UI library approved for visual/functional use** after the fixes above. Ready for product-owner sign-off before Phase 3.

---



## Phase 3 — Host product experience & information architecture

### User prompt (summary)

Implement Host-facing IA after Phases 1–2 approval: Overview, Events, Event detail shell (5 sections), Templates Coming Soon, Settings; global nav Overview/Events/Templates/Settings; event nav Overview/Invitation/Guests/RSVP/Settings; mobile bottom tabs + sticky equal-width event nav; Postgres on **5433** without editing `docker-compose.yml` or touching 5432; migrations/seeds; browser QA; update this doc; no Phase 4 / Invitation Builder; no commits.

### Architecture audit (before implementation)

| Area | Finding |
| --- | --- |
| Stack | Nuxt 4 + Vue 3 + i18n (`prefix_except_default`), Drizzle + postgres-js |
| Auth | Cookie session; `middleware: auth` on `/panel/**` |
| Panel | Thin layout + sidebar (Dashboard/Events only); KPI-ish overview |
| Events | List/create APIs exist; `[id]` was a placeholder page |
| Schema | `events`, `invitations`, `guests` already modeled |
| Migrations | No checked-in SQL migrations; strategy is `drizzle-kit push` |
| Compose | `docker-compose.yml` maps **5432** (left untouched) |

### Product / layout decisions

- **Event is central.** Guests & Invitations are event-scoped only (no global Guests/Invitations nav).
- **Global Host nav:** Overview · Events · Templates · Settings.
- **Event nav:** Overview · Invitation · Guests · RSVP · Settings (sticky row under top bar; equal-width columns).
- **Mobile:** bottom tab bar for global nav; inside an Event, global **Events** tab stays active.
- **Desktop:** left sidebar for global nav; event subnav above content.
- Overview answers “what next?” — no decorative KPI dashboards.
- Invitation / Guests / RSVP / Event Settings workflows are **explicit shells**, not fake completed features.
- Templates is an intentional Coming Soon page (no fake template cards).

### Implemented routes

| Route | Purpose |
| --- | --- |
| `/panel` | Host Overview (empty / populated / loading / error) |
| `/panel/events` | Events list |
| `/panel/events/create` | Create event (existing, restyled) |
| `/panel/events/:id` | Event shell + Overview |
| `/panel/events/:id/invitation` | Invitation shell (Coming soon) |
| `/panel/events/:id/guests` | Guests shell (Coming soon) |
| `/panel/events/:id/rsvp` | RSVP shell (Coming soon) |
| `/panel/events/:id/settings` | Event settings shell (Coming soon) |
| `/panel/templates` | Templates Coming Soon |
| `/panel/settings` | Host account settings (read-only basics) |
| `GET /api/v1/events/:id` | Owned event detail + invitation status + RSVP summary |

EN mirrors under `/en/...`.

### Database setup

- **Intended Docker path:** `docker-compose.usly.yml` → host **5433→5432**, user/db `usly`, password only in local env.
- **Scripts:** `npm run db:up` / `db:down` use the 5433 compose file. Legacy 5432 compose remains via `db:up:5432`.
- **Local env:** `.env` (gitignored) from `.env.example` pointing at `127.0.0.1:5433`.
- **Schema apply:** `npm run db:push` (`drizzle-kit push --force`) — existing strategy; no DB reset.
- **This machine:** Docker socket not writable without interactive sudo. Postgres 16 was started **user-locally** on **5433** under `~/.local/pg-usly` (does not touch 5432). Helper: `npm run db:local -- start|stop|status`.

### Seed / test accounts (local only)

| Account | Email | Password env | Notes |
| --- | --- | --- | --- |
| Admin | `SEED_ADMIN_EMAIL` (default `admin@usly.local`) | `SEED_ADMIN_PASSWORD` | Super-admin |
| Host | `SEED_HOST_EMAIL` (default `host@usly.local`) | `SEED_HOST_PASSWORD` | Demo host with ≥2 events + guests/RSVPs |

Default local passwords live only in `.env` / developer docs for local QA — **not** production secrets.

Seeded host events include published upcoming wedding (with guests/RSVPs), draft birthday, and archived gathering.

### Components created / reused

**New:** `PanelHostSidebar`, `PanelHostMobileTabs`, `PanelHostTopBar`, `PanelEventSubnav`, `PanelEventCard`, `useHostNav`, `format-event` helpers.

**Reused:** Phase 2 `UiApp*` primitives, tokens, theme/locale chrome, auth middleware, event list/create APIs (enriched).

**Admin:** still uses existing `PanelAppSidebar` variant.

### Browser QA results

Executed against `http://localhost:4827` with Cursor browser automation + CDP.

| Check | Result |
| --- | --- |
| Unauthorized `/panel` → login | **Passed** |
| API `GET /api/v1/events` without session → 401 | **Passed** |
| Empty Overview (new register `empty@usly.local`) | **Passed** |
| Populated Overview (seeded host) | **Passed** |
| Events list with real DB cards | **Passed** |
| Event detail + all 5 sections | **Passed** |
| Active global Events while in Event | **Passed** |
| Active event section states | **Passed** |
| Templates Coming Soon (no fake cards) | **Passed** |
| FA RTL + EN LTR | **Passed** |
| Light + dark (EN dark bg `#100e0c`) | **Passed** |
| Overflow 320/375/390/430/768/1024/1440 | **Passed** (`overflowX` false; equal-width event nav) |
| Mobile bottom tabs / desktop sidebar at ≥768 | **Passed** |
| `npm run build` | **Passed** |
| `nuxi typecheck` / `vue-tsc` | **Failed (pre-existing)** typescript@7 vs vue-tsc export mismatch |
| Docker Compose up on this agent host | **Blocked** (docker.sock permission; used user-local PG on 5433 instead) |

### Known limitations

- Invitation Builder, guest management workflows, RSVP submission UX, public invite polish → **deferred (Phase 4+)**.
- Host Settings is read-only account summary for now.
- Archived seeded gathering may lack invitation row (null invitation status) — non-blocking.
- Typecheck toolchain still broken pre-Phase 3.

### Deferred / non-goals this phase

- Phase 4 Invitation Builder
- Public invitation experience redesign
- Admin panel work
- Billing / subscriptions
- Advanced analytics

### Features delivered (commercial framing)

| Feature | Why | Benefits | Money / billing potential |
| --- | --- | --- | --- |
| Event-centric Host IA | Matches core workflow; reduces confusion | Faster time-to-first-invite | Higher activation → paid plans |
| Actionable Overview | “What next?” beats vanity KPIs | Better host retention | Conversion from first event → publish |
| Event shells for Invite/Guests/RSVP | Honest roadmap; clear upsell surface later | Trust; no fake features | Premium modules attach to these tabs |
| Templates Coming Soon | Holds nav real estate for catalog | Sets expectation for paid template packs | **High** — template marketplace / VIP packs |
| Real RSVP summaries when data exists | Proves value of guest responses | Hosts see product payoff early | Justifies guest-limit plan tiers |

### How to review

1. Start Postgres on 5433 (`npm run db:up` or `npm run db:local -- start`)
2. `cp .env.example .env` → `npm run db:push` → `npm run db:seed` → `npm run dev`
3. Sign in as seeded host (`SEED_HOST_*`)
4. Walk Overview → Events → Event sections → Templates → Settings; toggle FA/EN and theme

---

## Phase 4 — Event creation & editing

### User prompt (summary)

Single-page Event create/edit (no wizard); reuse Phase 3 IA; typed validation; ownership checks; date required + optional times/location; do not publish invitations on create; edit via Event Settings; no Phase 5; no commits; no destructive DB ops.

### Audit notes

- Schema already had `title`, `typeId`, `description`, `scheduledAt`, `timezone`, `venueName`, `venueAddress`, `settings` jsonb, `status` draft/published/archived.
- Event types are catalog rows (not PG enums). Existing catalog expanded with `anniversary`, `graduation`, `corporate`, `other`; `aghd` labeled Engagement in EN.
- Create API previously accepted optional datetime only; invitations were inserted as **`active`** (lifecycle bug vs product intent).
- Event Settings was a Coming Soon shell.

### Product / UX decisions

- **One page**, three sections: Basic · Date & time · Location.
- Shared `PanelEventForm` for create + edit (Settings entry).
- Date required; start/end times optional; end requires start and must be ≥ start.
- End time stored in `events.settings.endsAt` (ISO) + `hasStartTime` flag — **no schema migration**.
- Wall clock interpreted in Asia/Tehran (`+03:30`).
- New events stay `status: draft`; new invitations created as **`draft`** (not published).
- Editing event fields never mutates invitation rows/status.

### Supported fields

| Field | Required | Storage |
| --- | --- | --- |
| Name | yes | `events.title` |
| Type | yes | `events.type_id` |
| Description | no | `events.description` |
| Date | yes | part of `events.scheduled_at` |
| Start time | no | part of `scheduled_at` + `settings.hasStartTime` |
| End time | no | `settings.endsAt` |
| Venue / address | no | `venue_name` / `venue_address` |

### APIs

- `POST /api/v1/events` — zod `eventWriteSchema`; returns `{ id, title, status }`.
- `PATCH /api/v1/events/:id` — same schema; ownership-scoped update.
- `GET /api/v1/events/:id` — now includes `endsAt`, `hasStartTime`.

### Database changes

- **No** table/column migrations; **no** `push --force` in this phase.
- Catalog seed upsert adds new event type slugs (run `npm run db:seed`).

### Localization

- `panel.eventForm.*` FA/EN; catalog labels for new types; Engagement label for `aghd`.

### Browser / API QA

| Check | Result |
| --- | --- |
| Empty form client validation | **Passed** |
| Create min + full via API | **Passed** |
| Invitation stays `draft` on create | **Passed** |
| Edit via PATCH; invitation unchanged | **Passed** |
| Cross-tenant PATCH → 404 | **Passed** |
| Unauth create → 401 | **Passed** |
| End-before-start → 422 | **Passed** |
| Browser create → Event Overview | **Passed** |
| Browser Settings UI edit (prefill → change all fields → Save → Overview → re-login verify) | **Passed** |
| Settings validation (empty name + end before start) | **Passed** |
| Invitation status unchanged after UI edit | **Passed** (`draft`) |
| Create/Edit FA RTL + EN LTR × Light/Dark | **Passed** (screenshots in `docs/qa/phase4-final/`) |
| Responsive Create+Edit @ 320/375/390/430/768/1024/1440 | **Passed** (no overflow / clipped inputs) |
| Date-only / start-only / start+end / end-without-start | **Passed** (form + persistence + Host display via `formatEventSchedule`) |
| Hard reload in automation browser | **Blocked** (session cookie drops); persistence verified after re-login + Settings prefill |
| Plan limit surface when at max events | **Passed** (observed; free max_events) |
| `npm run build` | **Passed** |
| Typecheck | **Failed (pre-existing)** TS7 / vue-tsc |

Screenshots: `docs/qa/phase4-final/` (`edit|create`-`en|fa`-`light|dark.png`, `create-320.png`, `edit-320.png`).

### Known limitations / deferred

- ~~Invitation Builder~~ → Phase 5 (complete for draft builder; publish still deferred).
- Native localized date picker beyond `input type=date|time`.
- Timezone picker UI (defaults Asia/Tehran).
- ~~Overview/list date formatting shows `00:00` for date-only events~~ **Fixed:** `formatEventSchedule` + list `hasStartTime`; date-only omits clock time.
- Free-plan event quota UX messaging could be richer.
- Automation hard-reload drops the session cookie in the Cursor browser; SPA navigation keeps the session.

---

## Phase 5 — Invitation Builder (Host draft)

### User prompt (summary)

Host-side Invitation Builder: template selection, invitation-specific content, restrained visual options, live draft preview, save/edit draft; no publish/public share/guest/RSVP; no Phase 6; no commits.

### Architecture audit

| Finding | Decision |
| --- | --- |
| Templates are **code-defined** (`shared/utils/invitation-templates.ts`), not DB rows | Keep code registry; three presets: `classic-warm`, `garden-soft`, `modern-ink` |
| One invitation row created with each Event (`draft` + `publicToken`) | Preserve 1:1 product intent; reads/updates use latest row by `created_at` (no unique constraint yet) |
| Event facts live on `events`; invitation presentation on `invitations` | Do not duplicate Event facts into templates |
| Status enum: `draft` / `active` / `closed` | PATCH content **never** changes status — stays Draft |
| Additive columns `template_slug` + `config` jsonb | Migration `0001_invitation_builder.sql` (IF NOT EXISTS); no `push --force` |
| One Invitation per Event | Migration `0002_invitation_event_id_unique.sql` adds `UNIQUE(event_id)` after duplicate check; Drizzle `.unique()` on `eventId` |

### Domain model

- **Event** → factual name/date/venue.
- **Template** → layout + default accent (code).
- **Invitation** → `title_override`, `message`, `template_slug`, typed `config` (`intro`, `accent`, `showDate`, `showVenue`).

### APIs

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/v1/events/:id/invitation` | Auth + ownership |
| PATCH | `/api/v1/events/:id/invitation` | Zod `invitationWriteSchema`; draft only |
| GET | `/api/v1/invitation-templates` | Public list of code templates |

### Frontend

- Overview + builder modes: `app/pages/panel/events/[id]/invitation.vue`
- Form: `app/components/panel/InvitationBuilder.vue`
- Shared renderer: `app/components/invitation/InvitationCanvas.vue` (draft banner on host; also used by existing `/i/:token` for active invites only — **no publish UI**)
- i18n: `panel.invitationBuilder.*` FA/EN
- `/panel/templates` remains Coming Soon (catalog marketplace deferred)

### Security QA

| Check | Result |
| --- | --- |
| Unauth GET invitation | **Passed** (401) |
| Host A GET/PATCH own | **Passed** |
| Host B GET/PATCH Host A invitation | **Passed** (404) |
| Invalid template slug | **Passed** (422) |
| Repeated PATCH same invitation id | **Passed** |
| Foreign event id | **Passed** (404 when authenticated) |

### Browser QA

| Scenario | Result |
| --- | --- |
| Invitation overview (not Coming Soon); Draft status | **Passed** |
| Open builder; edit content + template + accent; live preview | **Passed** |
| Save draft; reload; values persist; Event facts unchanged | **Passed** |
| Invitation remains `draft` (no publish) | **Passed** |
| FA RTL + EN LTR × Light/Dark | **Passed** |
| Responsive 320–1440 (no overflow/clipped) | **Passed** |
| Regression: Overview, Events, Event Overview, Settings, Templates Coming Soon | **Passed** |
| `npm run build` | **Passed** |
| Typecheck | **Failed (pre-existing)** TS7 / vue-tsc |

Screenshots: `docs/qa/phase5-final/`.

### Out of scope (confirmed)

Public Invitation publishing, public URL distribution, Guest management, RSVP workflows, template marketplace, drag-and-drop page builder.

### Known limitations

- ~~No unique DB constraint on `invitations.event_id`~~ **Fixed:** `invitations_event_id_unique` (`0002_invitation_event_id_unique.sql`).
- ~~Publish / close / share link deferred~~ → **Phase 6**
- `expires_at` unused.
- `/panel/templates` still Coming Soon (separate from per-event builder templates).

---

## Phase 6 — Public Invitation & Publishing

### Status

**Complete for product review** (not self-approved). RSVP remains Phase 7.

### User prompt (summary)

Full Phase 6: architecture audit, public unlisted invitation via token, Host publish/close/reopen, public renderer reusing Phase 5 templates, security/caching/noindex, FA/EN + responsive browser QA, screenshots, IMPLEMENTATION.md update; no commit; no Phase 7.

### Architecture audit (source of truth)

| Finding | Decision |
| --- | --- |
| `invitations.public_token` UNIQUE + cryptographically generated | Reuse; new Events use `nanoid(21)`; reopen never rotates token |
| `UNIQUE(event_id)` already enforced (`0002`) | No schema change required for Phase 6 |
| Status enum `draft` / `active` / `closed` | Lifecycle via dedicated POSTs; content PATCH stays content-only |
| Public GET already Active-only | Harden Cache-Control + noindex; remove `/i/**` SWR |
| `InvitationCanvas` + code templates | Shared renderer; host preview vs public access boundaries |
| Event facts on `events` | Public DTO joins Event live — no duplicated facts |

### Public URL and access model

- Route: `/i/{publicToken}` (FA default) and `/en/i/{publicToken}` (EN). Locale follows URL prefix; switching locale does not mutate invitation config.
- Access: **unlisted link** — anyone with the token can view an **Active** invitation. Not searchable; no public directory.
- Draft / Closed / unknown token → not-found style unavailable page + API **404**. Same response shape to avoid leaking ownership.
- `robots`: `noindex, nofollow` (page meta + `X-Robots-Tag` route headers).
- Caching: route rules `Cache-Control: private, no-store`; public API `private, no-store, max-age=0, must-revalidate`. Previous `swr: 60` on `/i/**` removed so Close cannot leave stale public HTML.

### Token lifecycle

1. Generated once when the Event (and its draft Invitation) is created.
2. Publish / Close / Reopen **preserve** `public_token`.
3. Closing does not mint a new token; Reopen restores the same URL.

### APIs

| Method | Path | Auth | Behavior |
| --- | --- | --- | --- |
| GET | `/api/v1/invitations/public/:token` | Public | Active only; public DTO fields only |
| POST | `/api/v1/events/:id/invitation/publish` | Host + ownership | `draft` → `active` (idempotent if already active); Closed must use Reopen |
| POST | `/api/v1/events/:id/invitation/close` | Host + ownership | `active` → `closed` (reject Draft) |
| POST | `/api/v1/events/:id/invitation/reopen` | Host + ownership | `closed` → `active` (preserve token) |
| GET/PATCH | `/api/v1/events/:id/invitation` | Host + ownership | Unchanged content APIs |

Publishing is never available on a public endpoint. Event status is **not** changed by invitation lifecycle.

### Host publishing UX

- Integrated into Event → Invitation overview (`invitation.vue`).
- Status badge + notes for Draft / Active / Closed.
- In-page confirm panel for Publish / Close / Reopen (not silent).
- After Active (and Closed): show public URL, Copy link, Open public page (Active only).
- Builder remains “Save draft”; Publish is a separate action and does not auto-save unsaved builder edits.

### Public renderer

- Layout `invitation` is a neutral shell (locale switch; no host paper chrome / theme switch).
- `InvitationCanvas` renders template layouts: classic / garden / modern with Phase 5 config + live Event facts.
- Host preview can show Draft; public route never can.

### Locale strategy

- Public language = i18n route locale (`/` FA RTL, `/en` EN LTR).
- Host dashboard theme does not redefine Template identity on the public page.

### Security QA (executed)

| Check | Result |
| --- | --- |
| Draft public URL unavailable | **Passed** |
| Publish → public 200; Close → public 404; Reopen → same token 200 | **Passed** |
| Token stable across lifecycle | **Passed** |
| Unauthenticated publish | **Passed** (401) |
| Host B lifecycle on Host A event | **Passed** (404) |
| Public payload keys only (`token`, `title`, `message`, `templateSlug`, `config`, `event` facts) — no host email/ids/guests | **Passed** |
| Event status unchanged after publish | **Passed** (`draft` stayed `draft`) |
| Event venue change reflected on public page; invitation message unchanged | **Passed** |

### Browser / responsive / locale QA

| Scenario | Result |
| --- | --- |
| Host Draft / Active / confirm / Dark + Light publish controls | **Passed** |
| Public FA RTL, EN LTR, mobile 320/375, tablet 768 | **Passed** (no horizontal overflow in captured viewports) |
| Templates classic-warm, garden-soft, modern-ink public render | **Passed** |
| Regression: panel overview, events, settings, invitation builder | **Passed** |
| `npm run build` | **Passed** |
| Typecheck (`nuxi typecheck`) | **Failed (pre-existing)** TypeScript 7 / `vue-tsc` `./lib/tsc` export — not Phase 6 app diagnostics |
| Automated unit `npm test` / lint scripts | **Not present** in package.json |

Screenshots: `docs/qa/phase6-final/` (see `qa-report.json`).

QA runners (clean env): `scripts/phase6-api-test.py`, `scripts/phase6-browser-qa.mjs`, `scripts/phase6-followup-qa.mjs`.

### Features delivered

| Feature | Why | Benefits | Money / billing potential |
| --- | --- | --- | --- |
| Publish / Close / Reopen | Controlled go-live without Event status coupling | Hosts can share, pause, resume safely | Gate paid “live invite” / capacity later |
| Unlisted public token URL | Shareable guest page without a directory | Privacy-friendly default for private events | Upsell custom domains / branded links later |
| Template-driven public renderer | Differentiated invites from one codebase | Premium feel per occasion | Template packs as plan add-ons |
| no-store + noindex | Unlisted ≠ indexed; Close must stick | Trust + compliance for private events | Enterprise/privacy positioning |

### Out of scope / Phase 7 boundary

**RSVP is deferred to Phase 7.** Not implemented: RSVP forms, guest responses, guest management, guest-specific links, RSVP questions, guest auth.

Also deferred: invitation marketplace, drag-and-drop builder, public search/directory, rotating tokens on reopen, `expires_at` enforcement.

### Known limitations

- Native browser dialogs remain only for unsaved-builder leave confirm; lifecycle uses in-page confirm.
- Playwright is not a package.json dependency; QA scripts expect a local Playwright/Chrome install.
- Free plan `max_events=5` can block creating new events during QA.
- Full matrix of every viewport × every template × every theme was sampled via automation + screenshots; not every combinatorial cell has a dedicated PNG.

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
| 2026-12-10 | Phase 2 expanded: playground `/_dev/ui`, prod exclusion, validation results |
| 2026-12-10 | Phase 2 browser QA: switch hit target, LTR digits, playground coverage |
| 2026-12-10 | Phase 3: Host IA, event shells, Templates Coming Soon, DB :5433, seeds, browser QA |
| 2026-12-11 | Phase 4: single-page Event create/edit, draft invitations, PATCH API, QA |
| 2026-12-11 | Phase 4 final browser QA: Settings UI edit, locale/theme, responsive, date/time |
| 2026-12-11 | Phase 4: date-only display fix (`hasStartTime` + `formatEventSchedule`) |
| 2026-12-11 | Phase 5: Host Invitation Builder (draft), templates, preview, QA |
| 2026-12-11 | Phase 5: UNIQUE(event_id) on invitations (`0002_invitation_event_id_unique.sql`) |
| 2026-12-11 | Phase 6: Public Invitation & Publishing (lifecycle APIs, public renderer, QA) |
