# Would You Rather Questions Generator

Static, client-side utility nested under the icebreaker games category at `/icebreakers/would-you-rather/`. It reuses the icebreaker page styles (`../style.css`), the shared random sampling helper, and the existing utility analytics. No new dependencies or runtime requests for question data.

The bank holds 100 original, family-friendly questions in four categories of 25: classic, funny, food and classroom. Every question starts with "Would you rather" and offers exactly two options. All Categories draws from the complete bank. Users can select 1, 5, or 10 questions. Each batch is unique, and single-question generation avoids repeating the immediately preceding question. Copy uses the Clipboard API with a selected, read-only text fallback when access is unavailable. Analytics follows the existing utility_view, utility_use and utility_copy pattern with utility_name `would-you-rather`; generated questions are not sent.

Content rules for extending the bank: questions are original (not copied from other sites), family-friendly, one sentence starting with "Would you rather" and ending in a question mark, with two comparable options.

## Validation

- `node --test tests/would-you-rather-model.test.js` validates the bank and the sampling model.
- Open `/tests/would-you-rather.html` through a local HTTP server for DOM/controller tests covering category/count combinations, regeneration, clipboard payload, denied clipboard access and analytics isolation.
- The browser contract in `.github/browser/utility-contracts.js` exercises the live page on desktop and mobile.

The page includes static explanatory content, canonical/Open Graph metadata, WebApplication structured data, a sitemap entry and links from the icebreakers category page, the homepage and related utilities.
