# Two Truths and a Lie Ideas Generator

Static, client-side game nested under the icebreaker games category at `/icebreakers/two-truths-and-a-lie/`. It reuses the icebreaker page styles (`../style.css`), the shared random sampling helper, and the existing utility analytics. No new dependencies or runtime requests for idea data.

The bank holds 90 original fill-in templates: 30 travel, 30 food, 30 classroom. The differentiator against incumbent two-truths generators is the fill-in format: ready-made statements cannot be anyone's truths, so each idea is a template with a `…` blank the player completes honestly (a truth) or invents (the lie). The page offers Any theme / Travel / Food / Classroom buttons plus 3/5/10 batch drawing with copy — 3 is one full turn, 5 is the default, 10 preps a party round. Analytics follows the existing utility_view, utility_use and utility_copy pattern with utility_name `two-truths-and-a-lie`; ideas are never sent.

Content rules for extending the bank: ideas are original, strictly family-friendly and answerable by anyone — no drinking, romance, money bragging or anything unsafe to admit in a classroom. Each idea is one statement template containing exactly one `…` blank, no terminal punctuation, in first person. A banned-word test enforces the obvious violations.

## Validation

- `node --test tests/two-truths-and-a-lie-model.test.js` validates the bank and the sampling model.
- Open `/tests/two-truths-and-a-lie.html` through a local HTTP server for DOM/controller tests.
- The browser contract in `.github/browser/utility-contracts.js` exercises the live page on desktop and mobile.

The page includes static explanatory content, canonical/Open Graph metadata, WebApplication structured data, a sitemap entry and links from the icebreakers category page, sibling games and the homepage.
