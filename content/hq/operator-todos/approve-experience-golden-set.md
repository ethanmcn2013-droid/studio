---
id: approve-experience-golden-set
title: Approve the first Signal experience golden set
status: retired
priority: P0
blocking: false
phase: Experience Quality OS · Golden approval
why: Baselines need founder-approved reference experiences or the system can preserve mediocrity with perfect pixel consistency.
href: /hq
date: 2026-07-15
action: "Review, revise, and approve the provisional five-experience golden set."
product: "Signal Studio suite"
recommended: "Approve one exemplary Studio company-surface reference plus one from each of the four customer products only after every required breakpoint has deterministic evidence, complete 13-dimension review, and no hard blocker."
alternatives: ["Revise one or more reference IDs before approval", "Approve a smaller evidence-complete set and expand later", "Leave the set provisional"]
default: "The golden set remains provisional and cannot justify a score of 4, a baseline approval, or a suite-quality claim."
consequence: "Without approval, visual comparisons can detect change but there is no founder-ratified reference bar for exceptional Signal quality."
trigger: "After the standard is approved and before golden references are used to approve baselines or certify critical/core experiences."
links: ["../../../experience/golden-set.json", "../../../experience/capture-plan.json", "../../../docs/experience/VISUAL_BASELINE_PROCESS.md", "../../../docs/experience/AUDIT_RUBRIC.md", "approve-signal-experience-standard.md"]
---

Retired 9 Dec 2026: the suite they scored was removed.


## Steps

> **Consolidation note · 2026-07-26.** This founder approval remains valid for
> the exact content-addressed historical references named below. It does not
> approve the redesigned unified-app routes or award the current 50/52 product
> gate. Materially changed Notes, Tasks, Timeline, or Signal references need
> fresh rendered evidence and a new approval record under the existing
> authorization rules.

1. Approve the [Signal Experience Standard](approve-signal-experience-standard.md) first.
2. Review the exact IDs in [`golden-set.json`](../../../experience/golden-set.json). Confirm the Studio item is a company-surface reference and the other four represent Tasks, Timeline, Signal, and Notes. Each must be a meaningful archetype, not merely an attractive screenshot.
3. Reconcile the golden IDs/states with [`capture-plan.json`](../../../experience/capture-plan.json). Every approved golden reference must be directly and reproducibly captured.
4. Review mobile, tablet, desktop, and wide evidence for each reference, including candidate/baseline/diff, Axe/runtime results, states, and open findings.
5. Review all 13 dimension scores against the [rubric](../../../docs/experience/AUDIT_RUBRIC.md). A golden reference should earn the bar; it is not simply the first passing screen.
6. Choose one outcome: **approve the set**, **approve a named subset**, **replace named references**, or **keep provisional with the missing evidence listed**.
7. Once evidence and founder approval exist, update the golden-set status/approval history and this task to `done` in the same change.

## Done when

Every approved reference is reproducible, fully reviewed, baseline-linked, free of hard blockers, and explicitly approved as a coherent suite set by the founder.

## Completion evidence

- Founder approval is recorded in [`golden-set.json`](../../../experience/golden-set.json) under the `founder` role and cites the [founder authorization receipt](../decisions/experience-quality-founder-authorization-2026-07-15.md).
- The approved set contains five references: Studio Design, Tasks board, Timeline wedding, Signal demo, and Notes wedding planning.
- All 20 required golden audit cells pass: five references across mobile, tablet, desktop, and wide.
- Every dimension score is at least `3`; every breakpoint mean is at least `3.5`.
- The delegated score receipt is [experience-golden-set-scoring-2026-07-16.md](../decisions/experience-golden-set-scoring-2026-07-16.md).
- The approval is explicitly limited to the evidence-complete golden set; the wider suite inventory remains ongoing coverage work.
