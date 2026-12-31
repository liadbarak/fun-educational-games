# Drawing Word Generator

Sketch-and-guess word generator at `/drawing-words/`.

Trademark note (decision-it9-ng-pictionary-words): route, title and H1 are
generic on purpose. "Pictionary" may appear only as a descriptive
compatibility mention in body copy ("Pictionary-style rounds"), never in
route, title, H1 or structured data.

- `words.js` — `DrawingWordsData`: 90 original drawable words, 30 per
  category (`easy`, `hard`, `actions`). Everything is concrete,
  family-friendly and drawable with simple lines.
- `model.js` — `DrawingWordsGenerator`: same contract as the icebreaker
  models (categories incl. `any`, quantities 1/5/10, previous-word
  avoidance, unbiased sampling via `shared/random-tools.js`).
- `generator.js` — `DrawingWordsPage` controller; analytics
  `utility_name: 'drawing-words'`.

Tests: `tests/drawing-words-model.test.js` (node),
`tests/drawing-words.html` + `tests/drawing-words.tests.js` (browser
harness). Browser contract: `.github/browser/utility-contracts.js`
under `/drawing-words/`.
