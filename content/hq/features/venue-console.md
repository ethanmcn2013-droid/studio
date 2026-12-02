---
id: venue-console
title: Venue console
product: tasks
category: Foundation
status: In Progress
priority: High
effort: Large
impact: High
owner: Ethan
lastVerified: 2026-12-02
---

## Started · 2 December 2026

A signed-in place in the App where a wedding venue's staff give a private plan
to each couple they book, then see and manage those plans. Today no venue
screen exists and the founder mints codes by hand.

Scope for the first version: venue and staff with three roles; give a plan by
email or as a code and link, one at a time or several at once; see each plan's
state, send again, copy the link, withdraw a plan that has not been started;
standing and usage; totals of use within the privacy boundary; a record of who
did what.

Out of scope: phone apps, venue self-sign-up, marketing pages, live payments,
real email, production migrations or flags, the reporting engine, the
couple-side redesign, schools.

## Where it stands

Nothing is built against a database. Three things are waiting on the founder:

- the architecture, proposed in `docs/architecture/ADR-009-venue-console.md`;
- the decision that amends Phase A, drafted in
  `content/hq/decisions/venue-console-2026-12-02.md`;
- the design direction, from three directions built over invented fixtures on
  the App branch `design/venue-console-directions`.

Work that needs none of those continues on fixtures: the switch that keeps the
console off in production, and review fixtures so every screen renders without
a database.

Everything in the build uses invented venues and couples. No real venue is
named and no venue is contacted.
