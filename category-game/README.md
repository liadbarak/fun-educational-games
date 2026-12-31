# Category Game List Generator

Letter-based list-game round generator at `/category-game/`.
One round = a random letter (classic 20-letter game die: no Q, U, V, X, Y, Z)
plus 8/10/12 categories, with a presentation-only countdown timer.

Trademark note (decision-it9-ng-scattergories-lists): the route, title and H1
are generic on purpose. "Scattergories" may appear only as a descriptive
compatibility mention in body copy, never in route, title, H1 or metadata
beyond the description's "Scattergories-style play".

- `categories.js` — `CategoryGameData`: 90 original category prompts,
  30 per theme (`classic`, `food`, `kids`), plus the 20-letter die.
- `model.js` — `CategoryGameGenerator`: themes incl. `any`, quantities
  8/10/12, `generate({count, theme, previousLetter})` returns
  `{letter, categories}`; never repeats the previous round's letter;
  unbiased sampling via `shared/random-tools.js`.
- `generator.js` — `CategoryGamePage` controller. The timer lives here,
  not in the model; `now`/`setInterval`/`clearInterval` are injectable
  for tests. Analytics `utility_name: 'category-game'`.

Tests: `tests/category-game-model.test.js` (node),
`tests/category-game.html` + `tests/category-game.tests.js` (browser
harness). Browser contract: `.github/browser/utility-contracts.js`
under `/category-game/`.
