import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import commercialTermsV2 from "../../contracts/commercial-terms.v2.json";
import commercialTermsV3 from "../../contracts/commercial-terms.v3.json";
import {
  COMMERCIAL_TERMS,
  formatEuroCents,
  getConsumerPricingPresentation,
  requireVerifiedAmount,
} from "./commercial-terms";
import {
  VENUE_EDITION_ANNUAL_PRICE_CENTS,
  VENUE_EDITION_COUPLE_ACCESS_DAYS,
  VENUE_EDITION_COUPLE_ACCESS_MONTHS,
  VENUE_EDITION_FOUNDING_ANNUAL_PRICE_CENTS,
  VENUE_EDITION_PLANS_PER_YEAR,
} from "./venue-edition";

test("exports only verified consumer prices as usable amounts", () => {
  assert.equal(formatEuroCents(requireVerifiedAmount("student")), "€9.99");
  assert.equal(formatEuroCents(requireVerifiedAmount("pro")), "€12");
  assert.equal(formatEuroCents(requireVerifiedAmount("event")), "€89");
  assert.equal(formatEuroCents(requireVerifiedAmount("venue")), "€1,500");
  assert.equal(
    COMMERCIAL_TERMS.plans.venue.annualAmountCents,
    VENUE_EDITION_ANNUAL_PRICE_CENTS,
  );
  assert.equal(
    COMMERCIAL_TERMS.plans.venue.coupleAccessMonths,
    VENUE_EDITION_COUPLE_ACCESS_MONTHS,
  );
  assert.equal(
    COMMERCIAL_TERMS.plans.venue.operationalAccessDays,
    VENUE_EDITION_COUPLE_ACCESS_DAYS,
  );
});

test("encodes the founder-ratified commercial policy pack", () => {
  assert.equal(COMMERCIAL_TERMS.plans.pro.annualAmountCents, 12000);
  assert.equal(COMMERCIAL_TERMS.plans.pro.workspaceLimitBasis, "unlimited");
  assert.equal(COMMERCIAL_TERMS.plans.student.workspaceLimit, 3);
  assert.equal(COMMERCIAL_TERMS.plans.event.postWindow, "read_only");
  assert.equal(COMMERCIAL_TERMS.plans.event.refundAccess, "revoked");
  assert.equal(COMMERCIAL_TERMS.schools.availability, "manual_quote_pilot");
  assert.equal(COMMERCIAL_TERMS.trialPolicy.openPaidFeatureTrial, false);
  assert.equal(COMMERCIAL_TERMS.broadLaunchDate, null);
  assert.equal(COMMERCIAL_TERMS.broadLaunchPolicy, "manual_go_no_go_only");
  assert.deepEqual(COMMERCIAL_TERMS.unresolved, []);
});

test("presents public consumer terms without converting cadence into permanence", () => {
  const pricing = getConsumerPricingPresentation();
  assert.equal(pricing.plans.free.access, "No recurring charge");
  assert.equal(pricing.plans.pro.editingGuestLimit, "See terms before purchase");
  assert.equal(pricing.plans.event.editingGuestLimit, "See terms before purchase");
  assert.equal(pricing.vatStatement, "All prices are inclusive of VAT at the prevailing rate.");
  assert.doesNotMatch(JSON.stringify(pricing), /forever|does not expire|lifetime/i);
});

/**
 * The Founding 25 (venue-edition-founding-25-2026-08-03, VEF-2026 D-009/D-020/
 * D-021). v1 encoded a 15-venue cohort with no founding rate and an unresolved
 * allowance, which is the state that let a live page publish one number while
 * the decision record held another.
 */
test("encodes the ratified Founding 25 position", () => {
  const venue = COMMERCIAL_TERMS.plans.venue;

  assert.equal(venue.founding.cohortSize, 25);
  assert.equal(venue.founding.annualAmountCents, 100000);
  assert.equal(
    venue.founding.annualAmountCents,
    VENUE_EDITION_FOUNDING_ANNUAL_PRICE_CENTS,
  );
  assert.equal(formatEuroCents(venue.founding.annualAmountCents), "€1,000");
  assert.equal(venue.founding.numberAssignedOn, "payment");
  assert.equal(venue.founding.placeHoldDays, 14);
  assert.equal(venue.founding.outreachCohortSize, 25);
  assert.equal(venue.founding.lockCondition, "continuous_renewal_without_lapse");
  assert.equal(venue.founding.lockFollows, "property");
  assert.equal(venue.founding.lockTransfersToNewProperties, false);
});

/**
 * D-001 point 16 and R-008. The same trap already caught this price lock once:
 * "for life" reached shipped copy while the canonical decision never said it.
 */
function assertNoPermanenceWording(contract: {
  plans: { venue: { founding: { forbiddenWording: readonly string[] } } };
}) {
  const serialised = JSON.stringify(contract).toLowerCase();
  for (const banned of ["for life", "forever", "in perpetuity", "lifetime"]) {
    const inForbiddenList = contract.plans.venue.founding.forbiddenWording
      .map((w) => w.toLowerCase())
      .includes(banned);
    assert.ok(
      inForbiddenList,
      `"${banned}" must be listed as forbidden wording`,
    );
    // "forever" is the Free plan's cadence value, not a Venue Edition promise.
    const occurrences = serialised.split(banned).length - 1;
    const allowed = banned === "forever" ? 2 : 1; // the ban list entry, plus Free's cadence
    assert.ok(
      occurrences <= allowed,
      `"${banned}" appears ${occurrences} times in the commercial contract`,
    );
  }
}

test("refuses permanence wording anywhere in the contract", () => {
  assertNoPermanenceWording(COMMERCIAL_TERMS);
});

/**
 * v2, the contract in force until v3 is ratified (D-036), states the
 * entitlement as unlimited (D-020). The 80 plans a year lives in the draft v3,
 * pinned below, which the app does not read.
 */
test("states entitlement as unlimited and never as a count", () => {
  assert.equal(COMMERCIAL_TERMS.plans.venue.activationAllowance, "unlimited");
  assert.equal(
    COMMERCIAL_TERMS.plans.venue.fairUseBehaviour,
    "notify_never_block",
  );
  assert.equal(
    COMMERCIAL_TERMS.plans.venue.redeemedWorkspaceSurvivesLicenceEnd,
    true,
  );
  assert.equal(
    COMMERCIAL_TERMS.unresolved.length,
    0,
    "the ratified contract must not retain unresolved commercial choices",
  );
});

/** D-021: both venue prices are the amount the venue pays, VAT included. */
test("states venue pricing as VAT-inclusive", () => {
  assert.equal(COMMERCIAL_TERMS.vat.basis, "inclusive");
  assert.equal(COMMERCIAL_TERMS.plans.venue.priceBasis, "vat_inclusive");
  assert.equal(
    COMMERCIAL_TERMS.vat.publicStatement,
    "inclusive of VAT at the prevailing rate",
  );
});

/** D-010 + D-022. 548 days is the floor, not the answer. */
test("carries the couple access grace rule, not just the floor", () => {
  assert.equal(COMMERCIAL_TERMS.plans.venue.operationalAccessDays, 548);
  assert.equal(COMMERCIAL_TERMS.plans.venue.weddingGraceDays, 90);
  assert.equal(
    COMMERCIAL_TERMS.plans.venue.coupleAccessRule,
    "max(redeemedAt + 548 days, weddingDate + 90 days)",
  );
});

/* ── Draft v3: the founder's 80 plans a year (D-036), not in force ─────────
 *
 * On 2 December 2026 the founder decided 80 plans a year for each venue, with
 * more bought at a discounted rate. On 3 December 2026 he confirmed that it
 * replaces D-020's "every booked couple, unlimited". The details he has not
 * decided stay in v3's `unresolved` list, so v3 is a draft and the app keeps
 * reading v2 until every one is answered and the founder authorises the move.
 * ----------------------------------------------------------------------- */

/** The fields D-036 changes. Everything else in v3 must equal v2. */
const D036_TOP_LEVEL_FIELDS = [
  "version",
  "accepts",
  "supersedes",
  "status",
  "inForceVersion",
  "unresolved",
  "resolvedSinceV1",
  "resolvedSinceV2",
] as const;
const D036_VENUE_FIELDS = [
  "activationAllowance",
  "activationAllowancePeriod",
  "activationAllowanceBasis",
  "activationAllowanceDecision",
  "additionalPlans",
  "fairUseBehaviour",
  "status",
] as const;

function withoutD036Fields(contract: object): Record<string, unknown> {
  const copy = JSON.parse(JSON.stringify(contract)) as Record<string, unknown> & {
    plans: { venue: Record<string, unknown> };
  };
  for (const field of D036_TOP_LEVEL_FIELDS) delete copy[field];
  for (const field of D036_VENUE_FIELDS) delete copy.plans.venue[field];
  return copy;
}

/** D-036: the decided values, and nothing he did not say. */
test("v3 records 80 plans a year, and no price for extra plans", () => {
  const venue = commercialTermsV3.plans.venue;
  assert.equal(commercialTermsV3.version, 3);
  assert.equal(commercialTermsV3.supersedes, 2);
  assert.equal(venue.activationAllowance, 80);
  assert.equal(venue.activationAllowance, VENUE_EDITION_PLANS_PER_YEAR);
  assert.equal(venue.activationAllowancePeriod, "year");
  assert.equal(venue.additionalPlans.availability, "purchasable");
  assert.equal(venue.additionalPlans.rateBasis, "discounted");
  assert.equal(
    venue.additionalPlans.amountCents,
    null,
    "no price for extra plans may be written until the founder sets one",
  );
  assert.equal(
    venue.fairUseBehaviour,
    null,
    "what replaces notify-never-block at the limit is open",
  );
  /* Carried forward on the delegated reading that the 80 replaces the
     allowance only. Whether it replaces all of D-020 is open (FQ2), so
     `venue_allowance_supersession_scope` stays in `unresolved`. */
  assert.equal(venue.redeemedWorkspaceSurvivesLicenceEnd, true);
  assert.equal(venue.releasedWorkspaceBrandingRemovalHours, 24);
});

/**
 * Pins every price, the VAT statement, Founding 25 and the couple term: D-036
 * changes none of them. It is also the tripwire for merging the January
 * release branch into main, whose v2 differs; v3 is then regenerated from the
 * merged v2.
 */
test("v3 equals v2 apart from the fields D-036 names", () => {
  assert.deepEqual(
    withoutD036Fields(commercialTermsV3),
    withoutD036Fields(commercialTermsV2),
  );
});

test("v3 lists every detail the founder has not decided", () => {
  assert.deepEqual(commercialTermsV3.unresolved, [
    "venue_allowance_supersession_scope",
    "venue_allowance_year_start",
    "venue_allowance_withdrawn_plan_return",
    "venue_allowance_limit_behaviour",
    "venue_additional_plan_price",
    "venue_additional_plan_expiry",
    "venue_allowance_plan_scope",
    "venue_annual_wedding_count_and_fair_use_ceiling",
    "venue_issuance_route_for_console_venues",
    "venue_allowance_effective_from",
  ]);
});

/** The contract the app reads holds nothing unresolved. */
test("a contract with open items is never the one the app reads", () => {
  const reader = readFileSync(path.join(__dirname, "commercial-terms.ts"), "utf8");
  if (reader.includes("commercial-terms.v3.json")) {
    assert.deepEqual(
      commercialTermsV3.unresolved,
      [],
      "commercial-terms.ts reads v3 while it still has open items",
    );
    assert.equal(commercialTermsV3.status, "ratified");
  } else {
    assert.match(reader, /commercial-terms\.v2\.json/);
    assert.equal(commercialTermsV3.status, "draft_not_in_force");
    assert.equal(commercialTermsV3.inForceVersion, 2);
  }
});

test("v3 carries no permanence wording", () => {
  assertNoPermanenceWording(commercialTermsV3);
});
