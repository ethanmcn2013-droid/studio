# D-036 surfaces: where the old entitlement terms still stand

Companion to D-036 in `DECISIONS.md` and to the HQ record
`content/hq/decisions/venue-allowance-2026-12-03.md`. D-036 records the
founder's 80 plans a year and that it replaces D-020's "every booked couple,
unlimited". This file lists the **surfaces** that still say unlimited, "never
blocks" or "every couple you book", and the founder question each one waits
on. The question ids FQ1 to FQ11 are defined in D-036's "What this does not
decide" table.

## Read this before you use it

**A point-in-time snapshot, taken on 3 December 2026 against
`feat/venue-allowance-terms` after b8306482.** Regenerate it with the commands
at the end before acting on any row. Line numbers drift; file paths and the
quoted words are what to check.

**This list changes nothing.** D-036 is a draft that is not in force:
`contracts/commercial-terms.v2.json` is what Studio reads, and no real venue
is limited. No row below is edited until its questions are answered and the
founder authorises the change. Public copy, outreach and decks also stay
inside the January no-publication window.

## 1. Surfaces still carrying the old terms

| # | Surface | What changes when answered | Waits on |
|---|---|---|---|
| 1 | `src/lib/venue-allotment.ts` and its test | An annual window, plans counted in the year, a refusal at the limit; fair use retired or kept as monitoring | FQ3, FQ4, FQ5, FQ8 |
| 2 | `src/lib/entitlements-db/codes.ts` (the live HQ mint) and `codes.test.ts` ("fair use must never block issuance") | Counting by year; `codes_issued` today never resets and never goes down | FQ3, FQ4, FQ5, FQ9 |
| 3 | `src/lib/entitlements-db/schema.ts`, `venues.ts`, and an additive migration in `signal-entitlements` | An annual window and bought extras. Any production schema change is a founder gate | FQ3, FQ6, FQ7, FQ8 |
| 4 | HQ `src/app/hq/entitlements/OnboardVenueForm.tsx` ("Unlimited, every booked couple"; "never caps issuance"), `actions.ts`, `MintCodesForm.tsx`, `page.tsx`, and `src/lib/hq/access.ts` | A default of 80 a year; "never caps issuance" goes; the near-allotment list returns | FQ3, FQ5, FQ8, FQ9 |
| 5 | Account projections: `src/lib/account/live/project-venue-access.ts`, `format.ts`, `csv.ts`, `types.ts`, and `src/app/hq/account-review/panels/access-panel.tsx` ("Every couple you book is covered.") | Plans given and left; the request-more flow becomes asking for extra plans | FQ5, FQ6 |
| 6 | On `release/january-2027` only: `src/lib/venue-fulfilment/store.ts`, its tests, `docs/guides/venue-fulfilment.md` | Count against the year, a typed refusal with the number left; the App protocol unchanged | FQ9, FQ10, then January authority |
| 7 | `scripts/venue-terms-setup.mjs` operator text ("the unlimited entitlement") | The words it prints | FQ3 |
| 8 | Comments citing D-020 in runtime files, `src/lib/venue-lifecycle.ts`, ADR-008 edge-case rows 3 and 4 ("keeps issuing (D-020 point 1)") | Repoint when the code changes | FQ2 and the implementation |
| 9 | `src/lib/venue-copy.ts` (dormant): the entitlement sentence, the FAQ ("The price does not change with the number of weddings you run."), the scale line | The sentence, and how extra plans are described | FQ6, FQ11 |
| 10 | Live home page: `src/components/landing-v3/landing-v3.tsx` ("up to 80 couples included"; "Gift an account to every couple you book"), `landing-sections.tsx`, `src/app/press/page.tsx` ("gifts an account to every couple it books") | "Up to 80 couples included" to "80 plans a year"; the "every couple" lines | FQ11, FQ6 |
| 11 | Outreach: `signal-growth/outbound/venue-edition-outreach.md`, `venue-edition-A1-staged.md`, `wedding-venue-outreach-kit.md`, `docs/strategy/VENUE_OUTREACH_SEQUENCE.md`, `evidence/E11.05-07-outreach-email.md`, `public/brand/collateral/venue/outreach-email.txt`, and the six pins in `scripts/check-venue-edition-contract.mjs` | "Every couple you book", "no per-couple maths" | FQ6, FQ11; outreach stays gated |
| 12 | Email templates `src/emails/templates/venue-outreach.tsx` and `venue-codes-ready.tsx` | "Each of your couples"; the codes-ready email could show plans left | FQ3, FQ6 |
| 13 | Proposal, order form, venue-team pack, call script and CRM criterion: `evidence/E11.11-12-proposal-and-objections.md`, `E09.11-copy-system.md`, `E11.09-10-discovery-and-demo.md`, `E11.01-02-crm-stages.md` | The order-form row; the CRM criterion inverts; the wedding-count line | FQ6, FQ7, FQ8 |
| 14 | `docs/strategy/FOUNDING_25_BENEFITS_CHARTER.md` ("No seat count, no per-couple arithmetic") | 80 a year; the survival sentence kept | FQ2, FQ7 |
| 15 | HQ-gated decks: `public/brand/business-loan-pack-2026.html` ("Every couple with a signed booking, unlimited."; "There is no activation cap"), `pitch-deck-2026.html` ("Unlimited workspaces"), `market-entry-deck-2026.html` | The unlimited claims | FQ6 and the price record |
| 16 | Strategy and HQ copy: `docs/strategy/VENUE_EDITION_STRATEGY.md`, `VENUE_EDITION_VIDEO_BRIEF.md`, `VENUE_GTM_EXECUTION_PLAN.md`, `src/lib/venues/wave-one.ts` ("The venue is not buying seats"), `src/lib/hq/marketing.ts` ("every booked couple receives") | "Volume does not move the price"; "not buying seats" | FQ6 |
| 17 | Copy rules P5 and P6 (`evidence/copy/prohibited-claims.v1.json`, `E09.10-copy-hierarchy.md`), and the claim in `E09.11-copy-system.md` that the checker reads that file | The number allowed and the vocabulary bans kept; wire the checker or correct the claim | FQ6 |
| 18 | `PROJECT_STATE.json` gates and notes ("Entitlement is every booked couple"; "Fair use notifies, never blocks") | Restate through `tools/project-control.mjs`, never by hand | v3 in force |
| 19 | On `release/january-2027` only: `content/hq/decisions/january-2027-launch.md` ("the existing couple term and unlimited allowance") and the S2 commercial-readiness row in `docs/execution/january-2027/PROGRAMME.md` | The allowance paragraph; S2's evidence predates any annual limit, so it does not prove one | FQ10 and the launch-date record |
| 20 | `docs/shipped-state.md` ("Entitlement is every couple with a signed booking, unlimited"), `CHANGELOG.md`, Atlas `content/atlas/pricing-and-entitlements.md` | Written after the change ships, never before | The implementation |
| 21 | Stale records: `docs/content-truth-audit.md` C-11, `docs/email-system/commercial-truth.md`, `BRIEF.md` ("Fair use notifies Signal HQ, it never blocks issuance"), `PROJECT.md` | A pointer to D-036, or a dated note | Nothing: the decision log outranks each of them, so a pointer can follow in a records pass |
| 22 | RAID R-016 and R-021, task E07.07 | Status notes pointing to D-036 | v3 in force; FQ6 for R-021 |
| 23 | App: its copy of `commercial-terms.v2.json` and fixture hash, and the venue console records | Move in the same pair as Studio's v3 | v3 ratified |
| 24 | `content/hq/risks/venue-console-issuance-authority.md` (draft PR 301) | Add the allowance as a hold | FQ5 |

## 2. Closed in the change that added this file

| Surface | What it now says |
|---|---|
| `content/hq/decisions/venue-edition-founding-25-2026-08-03.md` | Its Entitlement section is marked amended in part, not in force, with the superseded paragraphs named; the summary table row points to D-036 |
| `content/hq/decisions/venue-editions-mechanic.md` (Active, "unlimited allocation") | A pointer to `venue-allowance-2026-12-03` and D-036, not in force |

## 3. How to regenerate this list

Run from the Studio repository root:

```bash
git grep -n -i -E 'every booked couple|every couple you book|unlimited allocation|never blocks? issuance|notify(,|) never block|notify_never_block|keeps issuing|no per-couple (maths|arithmetic)|up to 80 couples|every couple with a signed booking|does not change with the number of weddings|Entitlement is every couple' -- . ':!docs/execution/venue-edition-and-films/DECISIONS.md'
git grep -n -i 'unlimited' -- src scripts public/brand content/hq
git grep -n 'D-020' -- src docs/architecture
```

Make the list match the grep, never the other way round. Session logs, handoffs
and dated evidence packets that record what was true on their day stay as they
are and are not listed. A row that is fixed moves to section 2 with the date;
it is not deleted.
