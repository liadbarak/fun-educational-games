# Wer würde eher? (German Most Likely To)

German-language party question generator at `/de/icebreakers/wer-wuerde-eher/`.
It is the German counterpart of `/icebreakers/most-likely-to/` (reciprocal
hreflang pair), with an independently written German bank — adapted, not
machine-translated.

- `fragen.js` — 90 original German questions, 30 per category
  (`lustig`, `arbeit`, `schule`). All questions are kind by design: being
  pointed at is a compliment or a laugh, never a dig. Every question starts
  with "Wer würde am ehesten" and ends with "?".
- `model.js` — `WerWuerdeEherGenerator`, same contract as the English
  most-likely-to model (categories incl. `any`, quantities 1/5/10,
  previous-question avoidance, unbiased sampling via `shared/random-tools.js`).
  Error messages are German.
- `generator.js` — `WerWuerdeEherPage` controller; analytics
  `utility_name: 'wer-wuerde-eher'`.

Tests: `tests/wer-wuerde-eher-model.test.js` (node),
`tests/wer-wuerde-eher.html` + `tests/wer-wuerde-eher.tests.js` (browser
harness). Browser contract lives in
`.github/browser/utility-contracts.js` under the family
`/icebreakers/wer-wuerde-eher/`.
