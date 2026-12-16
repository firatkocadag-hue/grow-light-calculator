# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-12-16
### Added
- Optional fixture unit price input per scenario for **Hardware Investment (CapEx)**, **1-Year / 3-Year Total Cost of Ownership (TCO)**, and **Simple Payback** (calculated only when DLI is equivalent).
- **CSV Export** (`UTF-8 BOM` for clean Excel compatibility in Turkish and English) with full unrounded inputs, results, and differences.
- **Swap A ↔ B** action and live Scenario A / B badges on the Reference DLI card.
- Inline SVG favicon, OpenGraph metadata, GitHub Issue/PR templates, and `SECURITY.md`.
- Expanded unit and DOM integration tests covering CapEx/TCO, payback guards, CSV generation, and scenario swap.

## [0.2.0] - 2026-12-16
### Added
- Bilingual UI toggle (**TR / EN**) and currency selector (`₸`, `₺`, `$`, `€`).
- Light and dark theme toggle with safe local preference persistence.
- 365-day (annualized) estimated electricity cost per scenario and in comparison.
- Pure CSS visual comparison bars for DLI and 30-day estimated cost.
- Transparent **Equivalent-DLI Reference** calculation inside the DLI-difference warning banner (including >24 h/day feasibility check).
- Shareable URL query links, **Copy A → B**, and ink-friendly **Print / PDF** view.
- General horticultural reference DLI ranges card and GitHub Actions CI workflow.

## [0.1.0] - 2026-12-16
### Added
- Standalone Turkish A/B grow light offer comparator (`index.html`, `styles.css`, `calculator.js`, `app.js`).
- Unrounded intermediate calculations for DLI, total AC input power (kW), daily consumption (kWh), and 30-day estimated cost.
- Explicit DLI-difference warning, input validation, unit tests, and MIT license.
