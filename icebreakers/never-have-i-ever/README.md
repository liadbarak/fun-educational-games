# Never Have I Ever Questions Generator

Static, client-side utility nested under the icebreaker games category at `/icebreakers/never-have-i-ever/`. It reuses the icebreaker page styles (`../style.css`), the shared random sampling helper, and the existing utility analytics. No new dependencies or runtime requests for statement data.

The bank holds 100 original, family-friendly statements in four categories of 25: classic, funny, food and classroom. Every statement starts with "Never have I ever" and ends with a period. All Categories draws from the complete bank. Users can select 1, 5, or 10 statements. Each batch is unique, and single-statement generation avoids repeating the immediately preceding statement. Copy uses the Clipboard API with a selected, read-only text fallback when access is unavailable. Analytics follows the existing utility_view, utility_use and utility_copy pattern with utility_name `never-have-i-ever`; generated statements are not sent.

Content rules for extending the bank (owner condition from the iteration-6 approval): statements are original (not copied from other sites), strictly family-friendly and workplace-safe — no drinking-game content, no romance, nothing humiliating; one sentence starting with "Never have I ever" and ending in a period.

## Validation

- `node --test tests/never-have-i-ever-model.test.js` validates the bank and the sampling model.
- Open `/tests/never-have-i-ever.html` through a local HTTP server for DOM/controller tests covering category/count combinations, regeneration, clipboard payload, denied clipboard access and analytics isolation.
- The browser contract in `.github/browser/utility-contracts.js` exercises the live page on desktop and mobile.

The page includes static explanatory content, canonical/Open Graph metadata, WebApplication structured data, a sitemap entry and links from the icebreakers category page, the homepage and related utilities.
