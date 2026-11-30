# Privacy and terms return · registry receipt

Branch `claude/signal-studio-landing-review-1xqa4u` changed two registered
Studio sources. Their materiality hashes were recomputed from the committed
files with the registry's own hash and spliced into the committed registry
entry by entry. No other entry moved.

## Entries refreshed

- `studio.page.privacy`: a new first section, "The waitlist", says what
  joining stores, why, who can read it, how long it is kept and how to be
  removed. The "small team" sentence and the reference to the retired
  changelog page are gone. The updated date moves to 30 November 2026.
- `studio.page.terms`: pricing now points at the home page's pricing section
  and says the prices there are planned until launch. The "small team"
  sentence and the promise to post outages on the retired changelog page are
  gone. The updated date moves to 30 November 2026. No other commitment
  changed.

Both pages now sit outside the launch boundary: `/privacy` and `/terms`
return 200 while the rest of the estate redirects home, and they render with
a short header and footer in place of the retired site chrome.

They were rendered from a local production build at 390px and 1440px with
light and dark device settings. An automated accessibility pass (WCAG 2 A and
AA) found no violations at 320, 390, 768 and 1440px, there was no horizontal
overflow, and the console was clean.

## What this receipt does not claim

A registry hash update is a record that the change was seen, not design
approval. Coverage values were not raised. The entries above still need
retained fixture, screenshot and accessibility evidence before any
certification claim.
