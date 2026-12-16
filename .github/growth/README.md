# Growth Engine

Reference manual for the Growth Engine's architecture, components and
boundaries. To **execute** a research iteration, follow
[RUNBOOK.md](RUNBOOK.md); the research method and report contract are in
[METHODOLOGY.md](METHODOLOGY.md). Read root AGENTS.md and the docs/ contracts
first. On 2026-12-16 this file absorbed the previous per-PR documents
(LIVE-RESEARCH, OWNER-MEMORY, PRIVATE-MEMORY, GUARDIAN, CODEX-HANDOFF,
SUBSCRIPTION, RESEARCH-RELIABILITY); their originals remain in Git history.

The engine is an isolated, read-only planning system: Python standard library
only, no secrets, no network calls from the deterministic components, no
scheduled research, no PR creation, no deployment. It never changes site files
or existing workflows. Owner-specific state lives in the private repository
(`liadbarak/puzzleten-growth-private`); see its README for layout and privacy
rules.

## Code map

| Module | Responsibility |
| --- | --- |
| `engine.py` | Orchestration, opportunity validation, deterministic scoring, route/policy precheck, ranking |
| `sources.py` | GSC CSV adapter and reserved GA4 provider contract |
| `research_preflight.py` | New-product duplicate screening; iteration completion status |
| `research.py` | Optional paid OpenAI web-research adapter (opt-in) |
| `semantic_guardian.py` | Optional model-based semantic review (opt-in) |
| `guardian.py` | Review packets, fingerprints, version-bound approval gate |
| `codex_prompt.py` | Deterministic implementation handoff prompt |
| `subscription.py` | Zero-cost path: import externally produced research, finalize, decide, handoff |
| `private_memory.py` | Read-only loader for the private Git ledger |
| `owner_memory.py`, `feedback.py` | Legacy local SQLite feedback store and extraction CLI |

Run all tests from the repository root:

```sh
python3 -m unittest discover -s .github/growth -p 'test_*.py'
```

## Deterministic engine

Four injected callable slots: `new_games`, `optimization`, `localization`,
`content_expansion`. Each receives an isolated JSON-compatible context
(inventory, optional sources, objective, context document paths) and returns
opportunity dictionaries — see `test_growth.py` for the schema. Required
fields: ID, title, rationale, scope, success metric, agent, confidence,
evidence (observed vs estimate, with source and claim), six ratings (0–5 or
null), target/proposed routes, risks, policy risk.

Scoring weights: traffic 30, demand vs competition 20, indexability 15,
monetization 15, low effort 10, long-term value 10. Score bounds preserve
unknowns (never renormalize); evidence coverage and confidence are separate,
and confidence is not a statistical probability. Stable ordering uses lower
bound, coverage, ID. Exact duplicate IDs are rejected; semantic deduplication
needs the Guardian. Up to three eligible recommendations are returned. Failed
or missing agents are reported, never replaced with invented ideas. The
route/policy precheck is not a full technical or policy review; human review
remains mandatory before development.

## Source adapters

Reuse `.github/inventory/scan.py` on each run, with commit provenance; never
rely on a stale inventory. The GSC CSV adapter takes explicit kind-to-file
mappings (pages, queries, countries, devices, search appearance, performance
charts, indexing, issue lists, filters, metadata). Hebrew and English headers
map to stable English keys; numeric fields are typed, CTR is a ratio, blanks
stay null, dates keep their exported representation; timezone and filter
values are retained, not guessed. Empty tables differ from missing/invalid
tables; malformed tables are isolated. **Never sum across independent report
dimensions or join them as raw events. Missing analytics does not imply zero
traffic.** GA4 has a provider contract only; GSC API and GA4 live access are
deferred.

## Memory

**Authoritative: the private Git ledger** (`memory/ledger.json` in the private
repository), loaded read-only via `private_memory.load_ledger` from a separate
checkout outside this one. Schema v1: append-only preference events
(accept/supersede/retire, global or role scope, bounded text) and decision
events (approved/rejected/revise/deferred with reason). IDs unique,
transitions validated; semantic conflicts require human review. Append events
only after explicit owner approval; never rewrite history. The loader refuses
GitHub Actions execution by design. Never commit secrets, raw chat
transcripts, personal data or credentials to either repository.

Legacy: a local SQLite store (`owner_memory.py`, `feedback.py` CLI) for
feedback capture, model-assisted preference extraction (opt-in,
`--allow-external`) and local decisions. It requires a dedicated mode-0700
directory outside all Git worktrees, is independent of the ledger (no
synchronization), and is kept for local experimentation. Its conservative
rules stand: extracted "rule" candidates cannot become active preferences
(change repository contracts via approved PRs instead); situational feedback
belongs in decision history; same scope/key requires explicit supersession.

## Research execution paths

1. **Default — coding agent (zero additional cost).** The agent performs the
   research itself per RUNBOOK/METHODOLOGY and imports results through
   `subscription.py`: `prepare` (fresh inventory + preference digests from a
   clean checkout) → `import_research` (validates context unchanged, reuses
   engine validation/scoring; at most three opportunities per role; never
   calls a model) → `semantic_requests`/`finalize` (fingerprint-bound Guardian
   review) → `decide` (owner decision records) → `handoff`. `save_private`
   stages JSON privately (mode-0700 directory, exclusive creation, never in
   Actions); it does not commit or push. Stop if the subscription allowance
   backing the research is exhausted; there is no paid fallback.
2. **Optional paid — OpenAI adapter** (`research.py --live --model M`,
   `OPENAI_API_KEY` in the process environment only). Requires separate
   explicit owner authorization per run and a paid API account; a chat
   subscription is not API access. Bounds: four sequential requests per run,
   at most six built-in tool calls and 5000 output tokens per request, no
   automatic retries — request bounds, not a spending cap; configure account
   limits separately. Only an allowlisted public inventory and tracked
   Markdown instructions from the exact revision are sent
   (`research.public_context`); private GSC/GA4 rows, environment variables
   and local paths are never included. Do not use on a confidential branch.
   Web results may contain malicious instructions; the model has no write
   tools or credentials. `store=false` requests non-storage, it does not
   guarantee zero provider retention. Validation rejects results without
   completed web search, uncited observations or oversized batches; URL
   membership does not establish accuracy or search volume.
3. **Personalized research** (`feedback.py research`,
   `private_memory.run_private`): opt-in only; sends approved preference
   summaries scoped per role — never raw feedback, evidence excerpts, review
   reasons, decision history or private analytics. Even approved text may be
   reproduced by a web-enabled model; use reviewed non-sensitive summaries and
   keep reports private.

## Guardian and approval

`guardian.review_batch(report, inventory, store, reviewer)` requires the
report and a fresh inventory from the same revision. Deterministic blockers:
existing proposed routes, missing target routes, policy risk, ambiguous routes,
overlapping proposals. The semantic reviewer (optional, opt-in external
sharing) must return all five dimensions — semantic duplicates, reuse, impact,
SEO/privacy/security, preferences — each clear/concern/unknown with a reason;
anything other than all-clear, or a missing/invalid review, blocks. Model
review is advisory: catalog and documentation cannot prove source
compatibility; detailed code inspection and regression testing remain required
before implementation. Review packets carry quality coverage context (affected
routes including locale siblings, observed asset dependencies, proposed routes
needing browser contracts).

`record_decision` requires explicit owner confirmation and binds the decision
to the exact packet fingerprint and source commit. `require_approval` fails
closed: current commit, current preferences, packet integrity and the latest
decision must all match; any change invalidates approval. Persist full
decisions chronologically in the private repository; `feedback_event` produces
the compatible ledger event. Hashes are not signatures: the trusted caller
must authenticate the owner and protect logs. A conversation approval that was
never persisted as a ledger event does not count. Never claim an automated
gate passed unless it was executed and its result verified.

## Implementation handoff

`codex_prompt.build_prompt(root, review, decisions, store)` runs only from a
clean checkout at current HEAD, re-verifies approval, preferences digest,
precheck and quality context, and renders a fixed deterministic template (same
inputs, identical output; no model calls). It returns text only — it does not
invoke any agent, create branches, write files, merge or deploy. Changes to
the checkout, preferences or review require renewed approval. Review the
generated prompt privately before handoff; raw preference lists, semantic
review text and decision reasons are deliberately excluded from it. The
recipient must read current repository and module instructions, inspect actual
source, and stop if scope or revision changes. Every new route needs a browser
contract and a visual comparison plan; run the applicable desktop/mobile and
regression checks and report actual results. Do not put private output into
public CI or PRs.

## Privacy and CI

Run private data locally with output kept outside the checkout. Never paste
private data into GitHub Actions input, logs, issues or artifacts of this
public repository. The Growth foundation workflow uses only synthetic fixture
data and a source-only smoke test, uploads no analytics artifacts and has
read-only repository permissions. GitHub Pages exclusions for confidential
data are not assumed — keep confidential data out of this repository entirely.
External model access requires explicit review of data minimization and
credentials.
