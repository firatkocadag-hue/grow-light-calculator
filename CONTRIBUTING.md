# Contributing to Grow Light Calculator

Contributions are welcome! Please keep the following project principles in mind before opening a pull request:

## Core Principles
1. **Zero dependencies & offline-first:** The calculator must work by opening `index.html` directly in a browser (`file://`) with no build step, npm packages, or external CDN/API calls.
2. **Honest lighting math:**
   - Never estimate PPFD from electrical wattage (W).
   - Keep all intermediate calculations unrounded; apply rounding only for display.
   - When Scenario A and Scenario B have different DLI values, never present lower electricity cost as equivalent-lighting savings.
3. **Synthetic sample data only:** Do not commit proprietary facility measurements, real quotes, credentials, or `.env` files.

## Running Tests

```bash
node tests.js
```

All unit and DOM integration tests must pass before submitting a pull request.
