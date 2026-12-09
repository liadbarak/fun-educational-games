# Riddles & Brain Teasers

This module supplies PuzzleTen’s first 200 English riddles. The bank is
`riddles.en.json`. Store a riddle once and attach every applicable activity and
topic to that record. Future experiences should reuse this bank and follow
**Play First, Filter Later**. Show a playable riddle on arrival, with filters
available for players who want them.

## Data model

| Field | Meaning |
| --- | --- |
| `id` | Required, globally unique string such as `rdl-0001`. |
| `question`, `answer`, `hint` | Required non-empty strings. Write a self-contained prompt, a clear solution, and a hint that gives the solver a next step. |
| `min_age` | Required integer, at least 3. The youngest recommended age. |
| `max_age` | Optional inclusive integer bound, at least `min_age`. Omit it or use `null` for open-ended eligibility. Use a cap only when there is an editorial reason. |
| `activities`, `topics` | Required arrays of one or more distinct allowed strings. |
| `difficulty` | Required rating relative to the minimum recommended age. |
| `riddle_type` | Required description of the dominant solving mechanism. |
| `language` | Required canonical locale identifier recognized by Node's `Intl.getCanonicalLocales`. English uses `en` in this bank. |
| `explanation` | Optional non-empty string for reasoning that adds to the answer. |
| `translation_group_id` | Optional non-empty string shared by localized versions of the same riddle. |

A riddle's primary group is the one containing its `min_age`. A riddle is
eligible for an age group if their inclusive ranges intersect. For example, a
riddle with ages 6 through 8 is primarily Kindergarten and also eligible for
Early Elementary. An uncapped riddle with minimum age 6 is also eligible for
every later group. The report uses inclusive range overlap for its combinations,
and treats “Kids” as ages 3 through 17. These counts include riddles suitable
for any age in the selected range. Every launch record has an open upper bound.

## Classification

The allowed values, group boundaries, initial age distribution and minimum
coverage live in `taxonomy.js`.

Choose activities according to how a riddle plays. Bedtime favors short,
approachable clues. Road trips favor prompts players can solve by listening
without paper or visual aids. A classroom tag indicates a prompt suited to
group participation at its recommended age. Work prompts should suit adult
colleagues, including short verbal challenges and longer problems for teams.
ESL tags favor familiar vocabulary and concrete clues. Choose specific topics
when they help someone find the riddle. Reserve `general` for prompts without a
more useful topic.

Easy means direct recognition or a simple association. Medium means inference,
indirect clues or moderate reasoning. Hard means several reasoning steps,
deliberate misdirection or a less obvious association. Rate the effort for the
youngest recommended audience. A riddle can be easy for an adult while still
requiring adult vocabulary.

Choose a primary type by how the solver reaches the answer. Recognition clues
use `what-am-i` or `who-am-i`, deduction uses `logic`, and language mechanisms
such as anagrams or double meanings use `wordplay`. Use `trick-question` when
careful reading defeats a misleading premise, `lateral-thinking` when reframing
the situation unlocks the solution, and `funny` when a punchline is the primary
payoff. Use `math` for quantitative reasoning and `sequence-and-patterns` when
recognizing the pattern is the central challenge.

## Editing and expanding the bank

1. Check the existing questions for the same clue or reasoning mechanism. Draft
   an age-appropriate question and solve it from the prompt alone. Check the
   result, competing answers, and hint, including how the riddle reads aloud.
2. For edits, retain the existing ID. For new riddles after launch, allocate a
   fresh unused ID, starting after `rdl-0200`, and never recycle issued IDs.
   Check changes to existing IDs against Git history. A snapshot can verify
   that an ID still exists, but it cannot tell if people exchanged IDs between
   two records.
3. Classify the prompt and run the checks below. Before expanding the launch bank,
   explicitly revise the release coverage contract. The reusable
   `validate(records, { initial: false })` entry point checks records and reports
   coverage for candidate or localized banks without applying launch counts.
4. To extend the taxonomy, record the reason for the new value, update
   `taxonomy.js`, and check the whole bank and report. Keep identifiers stable.
   A rename requires an intentional migration of tagged records and consumers.

For a translation, assign a new record ID and use the same
`translation_group_id` on the source and localized record. A translation can
have different activities, difficulty or age guidance when that better suits
the local audience. Confirm that any wordplay still works in the new language.
The current entry point validates the English launch bank. A future caller can
load additional banks and use the reusable validator to check global ID
uniqueness. Exact question matches are evaluated within each language.

## Checks and coverage report

From the repository root with Node.js installed, run:

```sh
node --test riddles/validate.test.js
node riddles/validate.js
```

The second command prints the reproducible JSON report and exits nonzero on
validation errors. The report includes both age views, every taxonomy count
(including zeroes), the requested combinations, minimum coverage gaps,
duplicate checks and advisory warnings. Redirect stdout if you want a report
file. Counts across tags and eligible age ranges overlap intentionally.

Exact duplicate questions are errors after Unicode, case and punctuation
normalization. Similar word sets can flag possible near-duplicates, and literal
answer text in a hint can flag a possible giveaway. Repeated normalized answers
are listed at three or more occurrences. These heuristics can miss synonyms,
short answers, semantic duplicates and indirect giveaways. They can also flag
distinct riddles with similar wording. Review ambiguity, factual correctness,
originality, age suitability and activity fit editorially.

## Play in the browser

Serve the repository root over HTTP (for example, with `python3 -m http.server`)
and open `/riddles/`. The player loads the English bank and shows a riddle
automatically. Hints and answers reset when the player advances or applies
filters. The page keeps its shuffled draw history in memory for the current
selection and avoids repeats until it has shown the whole matching pool.
Applying or clearing filters starts a fresh draw from the new pool.

Run `node --test riddles/*.test.js` to check the bank and the player model.
