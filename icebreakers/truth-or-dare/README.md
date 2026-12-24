# Truth or Dare Generator

Static, client-side game nested under the icebreaker games category at `/icebreakers/truth-or-dare/`. It reuses the icebreaker page styles (`../style.css`), the shared random sampling helper, and the existing utility analytics. No new dependencies or runtime requests for prompt data.

The bank holds 100 original prompts: 50 truth questions and 50 dares. The differentiator against incumbent truth-or-dare generators is deliberate cleanliness: truths are grandmother-safe, dares are 30-second physical-comedy performable in a living room or classroom. The page offers Truth / Dare / Surprise me buttons plus 1/5/10 batch drawing with copy. Each batch is unique, and single-prompt generation avoids repeating the immediately preceding prompt. Analytics follows the existing utility_view, utility_use and utility_copy pattern with utility_name `truth-or-dare`; prompts are never sent.

Content rules for extending the bank (owner condition, decision-it7-truth-or-dare): prompts are original, strictly family-friendly and indoor-safe — no drinking, romance, food challenges, leaving the room, strangers or other people's belongings. Truths are one question ending in `?`; dares are one instruction ending in `.`, performable within about a minute. A banned-word test enforces the obvious violations.

## Validation

- `node --test tests/truth-or-dare-model.test.js` validates the bank and the sampling model.
- Open `/tests/truth-or-dare.html` through a local HTTP server for DOM/controller tests.
- The browser contract in `.github/browser/utility-contracts.js` exercises the live page on desktop and mobile.

The page includes static explanatory content, canonical/Open Graph metadata, WebApplication structured data, a sitemap entry and links from the icebreakers category page, sibling games and the homepage.
