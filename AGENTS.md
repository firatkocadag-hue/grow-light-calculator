# Agent and contributor guidance

## Scope

This repository is Grow Light Calculator: a standalone, MIT-licensed, offline-first browser tool for comparing two horticultural lighting proposals. These instructions apply only to this repository.

- Read `README.md` and `CONTRIBUTING.md` before changing behavior. Follow `SECURITY.md` for vulnerability reporting.
- Keep the implementation in plain HTML, CSS and JavaScript. Preserve operation from `file://`, with no build step, dependencies, API calls or telemetry.
- Work on one clearly scoped task at a time. Inspect only the relevant files; avoid unrelated refactors or generated files. Do not add dependencies, paid services, credentials, or external integrations without explicit maintainer approval.

## Calculation invariants

- Do not infer PPFD from electrical watts; PPFD is an input measured or specified at the canopy.
- DLI = PPFD × hours × 3600 / 1000000. Use driver-inclusive AC power and preserve unrounded intermediate results.
- Never represent lower cost at a different DLI as equivalent-lighting savings, and do not calculate payback for unequal DLI. Flag equivalent-DLI operating durations above 24 h/day.
- Keep all example inputs synthetic; no real quotes, site measurements, personal data, secrets, or material from other projects. Treat URL parameters and CSV output as untrusted inputs/outputs and preserve validation and escaping.

## Files and verification

- `calculator.js`: calculation and input/output logic; `app.js`: UI behavior and translations; `index.html` / `styles.css`: static interface.
- `tests.js`: unit and DOM integration checks. Run `node tests.js` (Node.js 18+). For behavior changes, reproduce the issue first and add a focused regression test before changing implementation.
- Maintain TR/EN parity, currency consistency, accessibility, and light/dark theme behavior. If UI behavior changes, verify the affected flow in a browser as well as the tests.
- Review the final diff and report exact checks and observed results; distinguish tests actually run from checks that remain unverified. Update relevant docs when behavior changes.

## Git and collaboration

- Use a focused branch for changes to behavior. Do not commit, push, open a PR, merge or publish a release unless the maintainer explicitly requests the specific action. Do not modify repository permissions or access other repositories.
- Review open issues and existing PRs before suggesting a contribution; avoid duplicates. Contributions must be substantive, accurate, and compliant with repository policies. Do not create artificial engagement, fake usage statistics, or automated PR volume.
