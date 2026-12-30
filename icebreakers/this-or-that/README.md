# This or That Questions Generator

Static, client-side game nested under the icebreaker games category at `/icebreakers/this-or-that/`. It reuses the icebreaker page styles (`../style.css`), the shared random sampling helper, and the existing utility analytics. No new dependencies or runtime requests for question data.

The bank holds 90 original quick-fire pairs: 30 food, 30 everyday fun, 30 work/school. The differentiator against incumbent this-or-that pages is form: incumbents are mostly static blog lists or AI template tools; this is an instant generator. The deliberate design boundary against our own Would You Rather page is **preferences vs dilemmas**: every pair here is a real thing people already have an opinion about (coffee or tea), answerable in one second, while Would You Rather holds invented scenario dilemmas worth debating. The banks are fully disjoint and the pages cross-link with that distinction explained on both.

The page offers Any / Food / Everyday fun / Work & school buttons plus 1/5/10 batch drawing with copy. Each batch is unique, and single-pair generation avoids repeating the immediately preceding pair. Analytics follows the existing utility_view, utility_use and utility_copy pattern with utility_name `this-or-that`; questions are never sent.

Content rules for extending the bank: pairs are original, strictly family-friendly, and quick — two plain options joined by `or`, ending with `?`, no scenarios and nothing anyone would mind answering aloud in a classroom. A banned-word test enforces the obvious violations and a shape test rejects would-you-rather phrasing.

## Validation

- `node --test tests/this-or-that-model.test.js` validates the bank and the sampling model.
- Open `/tests/this-or-that.html` through a local HTTP server for DOM/controller tests.
- The browser contract in `.github/browser/utility-contracts.js` exercises the live page on desktop and mobile.

The page includes static explanatory content, canonical/Open Graph metadata, WebApplication structured data, a sitemap entry and links from the icebreakers category page, sibling games and the homepage.
