---
id: venue-allowance-2026-12-03
title: Each venue gets 80 plans a year, and can buy more
category: Pricing
date: 2026-12-03
status: Active
reviewDate: 2027-03-01
relatedObjects: [venue-edition-founding-25-2026-08-03, venue-console-2026-12-02, january-2027-launch, contracts/commercial-terms.v3.json, VEF-2026 D-020, VEF-2026 D-036, Venue Edition, Access]
---

## Decision

On 2 December 2026, asked whether it is 80 and over what period, Ethan
answered: *"Yes, it is 80. Annually, and 80 annually, and they'll have the
ability to purchase more at a discounted rate."*

On 3 December 2026, asked "Does your 80 plans a year replace Studio's 'every
booked couple, unlimited' terms?", he answered: *"Yes, 80 replaces it."*

Each venue gets **80 plans a year**. A venue can buy more. The price of extra
plans is not set, and no surface may show one.

The decision log entry is VEF-2026 D-036, in
`docs/execution/venue-edition-and-films/DECISIONS.md`. It supersedes D-020 in
part. His approval covers the two answers above. The reading of their scope
and every default below are delegated, and marked as such.

## What this amends

`venue-edition-founding-25-2026-08-03`, its Entitlement section in part: the
no-number paragraph, and fair use as an entitlement rule. Its price, Founding
25, VAT and term sections stand, and it stays Active. `venue-editions-mechanic`
carries a pointer here for its "unlimited allocation".

## What survives, on a delegated reading (FQ2, pending his answer)

He was asked about Studio's "every booked couple, unlimited" terms, which is
also D-020's title, so whether 80 replaces only the allowance or all of D-020
is open. Until he answers, this record reads it as the allowance only, and the
following carry forward:

- The survival sentence: a redeemed workspace keeps its full term and Keepsake
  whatever happens to the licence. Only new issuance stops.
- The release rule: if a couple cancels or moves venue, the venue can release
  the workspace, the couple keeps their content in Keepsake, and venue branding
  and the venue's name come off within 24 hours.
- No volume screen on the founding rate.
- The annual wedding count is not superseded, but its stated purpose (setting
  the issuance ceiling) belonged to the fair-use ceiling, so whether the count
  is still collected is open.
- The per-wedding arithmetic.

Either way, this record changes no price, VAT statement or Founding 25 term.

## What this does not decide

Each runs on the delegated default named, on isolated test data only, and none
is presented as answered. The ids FQ1 to FQ11 match VEF-2026 D-036 and the
surfaces list.

| Id | Open | Delegated default | Blocks |
|---|---|---|---|
| FQ1 | Whether he owns this record or its drafting was delegated (F21, second half) | Drafted under delegation, for his review before merge | Merging this record; ADR-009's F21 release precondition |
| FQ2 | Whether "80 replaces it" replaces only the allowance or all of D-020 | The allowance only: the survival sentence, the release rule and the rejected volume screen carry forward (delegated) | `venue_allowance_supersession_scope` in v3; v3 ratification; ADR-008 and `venue-lifecycle.ts` citations; the survival sentence in outreach and the Founding 25 charter |
| FQ3 | When a venue's year starts | The day it joined, renewing on its anniversary (App D1) | `venue_allowance_year_start` in v3; Studio counting by year; the HQ screens |
| FQ4 | Whether a plan withdrawn before it starts goes back into the 80 | Yes (App D2) | `venue_allowance_withdrawn_plan_return` in v3; Studio counting, whose counter today never goes down |
| FQ5 | What happens at the 81st plan when none have been bought | Giving pauses: refused with the reason, the number left and a way to ask; HQ raises the number; nothing given changes (App D3) | `venue_allowance_limit_behaviour` and `fairUseBehaviour` in v3; retiring "notify, never block" in code, HQ and the account screens; copy rules P5 and P6 |
| FQ6 | The price of extra plans, and whether they expire with the year | No price anywhere. Asking records a request; HQ raises the number | `venue_additional_plan_price` and `venue_additional_plan_expiry` in v3; every venue-facing sentence about extra plans; R-021 |
| FQ7 | Whether the 80 covers Founding 25, standard and pilot venues alike, including whether a founding venue above 80 pays for extra plans, given D-020's "locked in at a thousand" | Studio unchanged (v2); the console applies 80 to every console venue on test data | `venue_allowance_plan_scope` in v3; HQ onboarding; the Founding 25 charter |
| FQ8 | Whether the wedding count is still collected, and the fair-use ceiling (D-026 R2) | Studio unchanged (v2) | `venue_annual_wedding_count_and_fair_use_ceiling` in v3; the HQ onboarding form; D-026 R2 |
| FQ9 | Whether HQ's signed issuance route closes for a venue with a console (F15) | Both routes work; HQ's counts exclude console plans | `venue_issuance_route_for_console_venues` in v3; Studio issuance changes |
| FQ10 | From when the 80 applies | v2 stays in force; no real venue is limited | `venue_allowance_effective_from` in v3; the January launch decision |
| FQ11 | How public copy states the allowance (the home page's "up to 80 couples included", "every couple you book") and how extra plans are described | Unchanged; no publication before 21 January | Public copy, outreach and decks (rows 9 to 16 of the surfaces list below) |

## When it is in force

v3 replaces v2 only when its unresolved list is empty, the founder has answered
or accepted each default above (FQ1 to FQ11), Studio's issuance counts against
the year, the App's contract copy and fixture hash move in the same pair, and
the founder authorises the release. Until then no real venue is limited, and
the January release candidate is unchanged.

## Where it is recorded

- `contracts/commercial-terms.v3.json`: 80 plans a year, extra plans
  purchasable at a discounted rate with no amount, and the open details as ten
  unresolved keys (FQ1 and FQ11 need no key). Its status is
  `draft_not_in_force`; v2 is the contract the app reads.
- `src/lib/venue-edition.ts`: `VENUE_EDITION_PLANS_PER_YEAR`. No Studio
  issuance path reads it yet.
- `scripts/check-venue-edition-contract.mjs` pins the 80, the year, this
  record's Active status, and refuses a read of v3 while it has open items.
- `docs/execution/venue-edition-and-films/evidence/D-036-surfaces.md`: every
  surface that still carries "unlimited", "never blocks" or "every couple you
  book", and the question each waits on. A dated snapshot; regenerate it
  before acting.

## Gates that stay closed

No production change, migration, flag, real email, live charge, outreach or
public copy. No price, VAT wording or Founding 25 change.
