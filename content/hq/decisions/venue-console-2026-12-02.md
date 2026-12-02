---
id: venue-console-2026-12-02
title: Venue staff give and withdraw plans themselves, from a signed-in console
category: Product
date: 2026-12-02
status: Active
reviewDate: 2027-03-01
relatedObjects: [venue-portal-phase-a, january-venue-fulfilment, venue-edition-founding-25-2026-08-03, january-2027-launch, docs/architecture/ADR-009-venue-console.md, docs/architecture/ADR-007-venue-portal-phase-a.md, docs/venue-portal/ROLES_AND_PERMISSIONS.md, docs/account/README.md, Venue Edition, Access]
---

## Decision

Recorded from the founder's build brief of 2 December 2026, and confirmed by
him the same day. Asked "Confirm the Phase A amendment: venue staff give and
withdraw plans themselves?", he answered "Confirm it". The confirmation is of
this decision and nothing wider: every gate listed at the end of this record
stays closed.

A wedding venue's staff give a private plan to each couple they book, and
withdraw a plan that has not been started, from a signed-in console in the
App. The founder stops minting codes by hand.

- The founder creates each venue in HQ and invites its owner. There is no
  self-serve venue sign-up.
- Three roles. An owner manages staff and billing and can do everything. A
  coordinator gives, resends and withdraws plans. A viewer sees totals only.
  A venue always keeps one owner.
- A venue can withdraw a plan only until the couple starts it. After that the
  plan is the couple's, and only HQ can end it.
- A venue is never a member of a couple's project. That rule does not change.
- The model is organisation, member, plan, so that schools can later give
  plans to their teachers. Everything is designed and named for venues now.

## What this amends

`venue-portal-phase-a`, on one point. Phase A said venues cannot mint or
revoke codes and that HQ is the only control plane for them. Venue staff may
now issue and withdraw. HQ remains the only place a venue is created, its
standing is set, and a started plan is ended.

Everything else in Phase A stands, unchanged:

- A venue never sees inside a couple's plan: no tasks, notes, guests, budgets,
  files, chat or collaborators.
- Use is shown as totals. Behaviour is withheld under three couples and rates
  under five. Missing figures are shown as missing, never as zero.
- Sponsorship is separate from membership.

What a venue may now see per plan is limited to what it entered itself (a
label, an optional wedding date, the address it typed), the plan's state, and
the day the couple started. It never sees the address of the account that
started the plan, when a couple was last active, or anything per couple after
that first day. A couple's shared timeline appears only if the couple chooses
to share it, and they can undo that.

The architecture is in ADR-009. The founder approved its Option 1 on
2 December 2026: venues, their staff and their plans live in the App, and the
console issues in process. He confirmed this record's amendment of Phase A
separately, later the same day.

## What this does not decide

The same brief records three other founder decisions that conflict with
current records. They are named here so nobody resolves them quietly. Each
needs its own record, and none is changed by this one.

| Subject | The founder's decision of 2 December 2026 | What the records say today |
|---|---|---|
| Price | €125 a month, billed monthly. Couples free. No VAT charged, because Signal Studio is not registered for VAT. | €1,500 a year including VAT, Founding 25 at €1,000 (`venue-edition-founding-25-2026-08-03`, `contracts/commercial-terms.v2.json`, `src/lib/venue-edition.ts`, the payment guide). The home page already reads "€125 a month". |
| Launch | Live for real venues on 1 March 2027, everything except the phone apps. Built by 31 January, rehearsed on test data through February. No venue is contacted before 1 March. | 21 January 2027 (`january-2027-launch`, the programme, the commercial terms). |
| Allowance | 80 plans a year for each venue. A venue can buy more at a reduced rate. Said later the same day, when asked whether it is 80 and over what period. | The terms say every booked couple, with no number (D-020). The home page says "up to 80 couples included". |

Until the price is recorded, the console shows no price, including for extra
plans. The allowance is different: the founder asked for it on screen ("they
need to know that they have 80 ... and they've used 20 of them ... and they
have so many left"), so the console design shows 80 a year, how many are
given and how many are left. The commercial terms and `src/lib/venue-edition.ts`
still say no number and need their own amending record before any venue sees
this.

## Design direction

On 2 December 2026 the founder picked a hybrid of two of the three directions
shown: Register (every plan on one ruled sheet) and Compliments (giving a plan
as handing over a card with the venue's name on it). The third, Season, was
not chosen. The lock, with the founder's words, is in the App repository at
`docs/design/labs/venue-console-2026-12/lock.md` on the branch
`design/venue-console-directions`.

The founder asked for four things the first directions did not have. Each is
drawn inside the visibility boundary above, not beyond it.

- **The allowance on screen:** 80 a year, given and left.
- **How long each couple has left.** A date and a measure of time on each
  started plan. It is worked out only from the day the couple started and the
  wedding date the venue itself entered, so it says "at least". A couple who
  enters a later date of their own gets longer, and the console is not told.
- **Whether couples are using their plans, by day and by week.** For all the
  venue's couples together, never for one. A day is marked only when three or
  more couples used their plans that day, so each mark is a figure the
  existing rule already allows. Weekly counts under three are withheld.
- **Owners can share their access.** An owner can invite another owner, a
  coordinator or a viewer. A venue always keeps one owner.

## Open questions for the founder

1. Answered in part on 2 December 2026: 80 a year, more at a reduced rate.
   Still open: when a venue's year starts (the design assumes the day it
   joined); whether a plan withdrawn before the couple starts goes back into
   the 80 (the design assumes it does); the price of extra plans; and what
   the console does at the 81st when none have been bought.
2. How many staff seats a venue gets.
3. Card subscription or monthly invoice, any free first month, and what
   becomes of Founding 25.
4. Whether unredeemed plans can still be started after a venue cancels.
5. Whether Signal Studio sends the couple's email in the venue's name.
6. Whether the founder approves each venue before it can issue.
7. How long a couple's address is kept after a plan is started or withdrawn.
8. Whether the shared timeline is on in production for 1 March.

## Gates that stay closed

This record does not open production. It does not authorise a migration, a
production flag, real email, a live charge or contact with any venue. Each is
authorised separately.
