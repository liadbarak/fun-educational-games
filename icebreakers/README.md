# Icebreaker Questions Generator

Static, client-side utility using the existing random-tools styles, random sampling helper, and utility analytics. No new dependencies or runtime requests for question data.

The bank holds 150 original, family-friendly questions in five categories of 30: getting-to-know, work, funny, deep and classroom. All Categories draws from the complete bank. Users can select 1, 5, or 10 questions. Each batch is unique, and single-question generation avoids repeating the immediately preceding question. Copy uses the Clipboard API with a selected, read-only text fallback when access is unavailable. Analytics follows the existing utility_view, utility_use and utility_copy pattern; generated questions are not sent.

Content rules for extending the bank: questions are original (not copied from other sites), family-friendly, one sentence ending in a question mark, and safe for mixed workplace groups in the work category (no politics, religion, health or relationship topics).

## Validation

- `node --test tests/icebreakers-model.test.js` validates the bank and the sampling model.
- Open `/tests/icebreakers.html` through a local HTTP server for DOM/controller tests covering category/count combinations, regeneration, clipboard payload, denied clipboard access and analytics isolation.
- The browser contract in `.github/browser/utility-contracts.js` exercises the live page on desktop and mobile.
- This static repository has no separate package build or configured lint task. JavaScript syntax checks and `git diff --check` supplement the tests.

The page includes static explanatory content, canonical/Open Graph metadata, WebApplication structured data, a sitemap entry and homepage/related-utility links.
