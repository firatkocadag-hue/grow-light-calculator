# Changelog

All notable changes to this project will be documented in this file.

## [0.2.0] - 2026-12-16
### Added
- Bilingual UI toggle (**TR / EN**) and currency selector (`₸`, `₺`, `$`, `€`).
- Light and dark theme toggle with safe local preference persistence.
- 365-day (annualized) estimated electricity cost per scenario and in comparison.
- Pure CSS visual comparison bars for DLI and 30-day estimated cost.
- Transparent **Equivalent-DLI Reference** calculation inside the DLI-difference warning banner (including >24 h/day feasibility check).
- Shareable URL query links, **Copy A → B**, and ink-friendly **Print / PDF** view.
- General horticultural reference DLI ranges card.
- Expanded `tests.js` with full DOM integration tests and GitHub Actions CI workflow.

## [0.1.0] - 2026-12-16
### Added
- Standalone Turkish A/B grow light offer comparator (`index.html`, `styles.css`, `calculator.js`, `app.js`).
- Unrounded intermediate calculations for DLI, total AC input power (kW), daily consumption (kWh), and 30-day estimated cost.
- Explicit DLI-difference warning, input validation, unit tests, and MIT license.
