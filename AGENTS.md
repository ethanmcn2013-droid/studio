# studio: signalstudio.ie and Signal HQ

The marketing site, plus Signal HQ at `/hq`: a private, password-gated, `noindex` founder dashboard. This repo is PUBLIC: no prices before launch, no targets, no CRM data, no funding material.
Read `../brand/DESIGN.md` before visual work. Voice and the banned-words list are in `BRAND.md`. `DESIGN.md` and `docs/BRAND.md` here are retired history.

## Commands

`pnpm typecheck`, `pnpm test`, `pnpm lint` and `pnpm build` all run before a PR; CI fails on lint. Start dev from the workspace `launch.json`. Keep the `packages` line in `pnpm-workspace.yaml`.

## HQ reads from source files

Change the source, and HQ picks it up on the next render.

| Changing | Source |
|---|---|
| decision | `content/hq/decisions/<id>.md` |
| risk | `content/hq/risks/<id>.md` |
| feature scope or status | `content/hq/features/<id>.md` |
| campaign | `content/hq/campaigns/<id>.md` |
| messaging, positioning | `content/hq/messaging.md` |
| a documented system (cron, DB, hook) | `content/atlas/<slug>.md`, and bump `lastVerified` |
| something shipped | `CHANGELOG.md`: `## YYYY-MM-DD · X·NN · verb · headline` |

- A room exists only if it is in `src/lib/hq/rooms.ts`, and `rooms.test.ts` enforces it.
- New status values go into `DECLARED_STATUSES` deliberately.
- Architecture is in `docs/HQ_ARCHITECTURE.md`.
- Founder-gated tasks go to the private Delivery Project issues. `content/hq/operator-todos/` is history.
