# 404 and error pages rebuilt · registry receipt

Branch `claude/signal-studio-landing-review-1xqa4u` changed two registered
Studio sources. Their materiality hashes were recomputed from the committed
files with the registry's own hash and spliced into the committed registry
entry by entry. No other entry moved.

## Entries refreshed

- `studio.state.root-not-found`: the page no longer renders the retired
  site's navigation and footer, whose links all redirect home. It is now one
  heading, one sentence and a button back to the home page, under the short
  landing-only header and footer, following the device theme. The 404 status
  and the noindex metadata are unchanged.
- `studio.state.root-error`: the same treatment. "Try again" and "Back to the
  home page" are separate actions, and the page gives the contact address.

Both were rendered from a local production build at 390px and 1440px with
light and dark device settings: the 404 through a missing static file and a
missing API path, the error page through an injected fault. An automated
accessibility pass found no violations, there was no horizontal overflow, and
both read without script.

## What this receipt does not claim

A registry hash update is a record that the change was seen, not design
approval. Coverage values were not raised. The entries above still need
retained fixture, screenshot and accessibility evidence before any
certification claim.
