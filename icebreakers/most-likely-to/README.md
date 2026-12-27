# Most Likely To Questions Generator

Static, client-side game nested under the icebreaker games category at `/icebreakers/most-likely-to/`. It reuses the icebreaker page styles (`../style.css`), the shared random sampling helper, and the existing utility analytics. No new dependencies or runtime requests for question data.

The bank holds 90 original questions: 30 funny, 30 team/office, 30 classroom. The differentiator against incumbent most-likely-to generators is kindness by design: incumbent lists lean on embarrassment (most likely to get dumped, fail, be broke); every question here makes being picked a compliment or a laugh — funny, warm, dependable or talented — which is what makes the game safe for classrooms, office teams and mixed-age parties. The page offers Any / Funny / Team & office / Classroom buttons plus 1/5/10 batch drawing with copy. Each batch is unique, and single-question generation avoids repeating the immediately preceding question. Analytics follows the existing utility_view, utility_use and utility_copy pattern with utility_name `most-likely-to`; questions are never sent.

Content rules for extending the bank: questions are original, strictly family-friendly and kind — nothing about relationships, money, trouble, or anything mean to be picked for. Each question is one sentence starting `Who is most likely to` and ending `?`. A banned-word test enforces the obvious violations.

## Validation

- `node --test tests/most-likely-to-model.test.js` validates the bank and the sampling model.
- Open `/tests/most-likely-to.html` through a local HTTP server for DOM/controller tests.
- The browser contract in `.github/browser/utility-contracts.js` exercises the live page on desktop and mobile.

The page includes static explanatory content, canonical/Open Graph metadata, WebApplication structured data, a sitemap entry and links from the icebreakers category page, sibling games and the homepage.
