# Growth Engine Runbook — run one research iteration

This is the entry point for the instruction "Run one PuzzleTen Growth Engine
research iteration according to the repository execution instructions." Any
capable coding agent with access to the two repositories should be able to
execute an iteration from this file alone, with no prior conversation history.

A research iteration is **read-only with respect to site code**. It produces a
report and proposed memory updates for owner review. It never modifies site
files, merges, deploys, enables advertising, or uses paid APIs. The approved
cost policy is Zero Additional Cost: no new subscriptions, paid APIs, paid
servers, or automatic paid fallbacks.

## Required access and capabilities

- This public repository (site source, contracts, engine code) at current main.
- The private repository `https://github.com/liadbarak/puzzleten-growth-private`
  (owner preferences, decisions, portfolio state, past reports), cloned
  **outside** this checkout (for example as a sibling directory). The private
  ledger loader refuses paths inside the public checkout and refuses to run in
  GitHub Actions.
- Python 3 and Git for the deterministic components.
- Web research capability (search and page reading) for evidence gathering.

Verify these capabilities **early**. A missing capability does not silently
shrink the iteration: record it, continue the stages that remain possible, and
report the iteration as PARTIAL or BLOCKED (see Definition of Done). Missing
analytics or missing quantitative evidence never means zero demand.

## Mandatory reading order

1. [AGENTS.md](../../AGENTS.md) — repository-wide guardrails and precedence.
2. [docs/architecture.md](../../docs/architecture.md),
   [docs/development-contract.md](../../docs/development-contract.md),
   [docs/testing-contract.md](../../docs/testing-contract.md).
3. [.github/growth/README.md](README.md) — engine architecture and privacy
   boundaries.
4. [.github/growth/METHODOLOGY.md](METHODOLOGY.md) — research method, roles,
   quality bar and the output contract for the report.
5. Private repository: `README.md`, `memory/ledger.json` (approved preferences
   and decision history), the research contracts under `memory/`,
   `portfolio/state.json`, and the most recent files under `reports/`.

Record the exact HEAD commit of both repositories in the report. Do not rely
on previous agent conversations, stale inventories, or memory of earlier runs.

## Stage sequence

Budget roughly 20% on context retrieval and planning, 60% on actual evidence
gathering and comparison, 20% on scoring, Guardian review and reporting. These
are research-effort allocations, not rigid timings: do not spend the whole
iteration reading documentation without performing market research.

1. **Inputs.** Generate a fresh inventory and load private context:

   ```sh
   python3 -m unittest discover -s .github/growth -p 'test_*.py'   # sanity: engine healthy
   python3 .github/inventory/scan.py > /path/outside/site-inventory.json
   ```

   Write the inventory to any location outside both checkouts. Known
   environment caveat: on macOS, the legacy `test_owner_memory.py` module
   fails because `owner_memory.py` rejects symlinked temp directories
   (`/var` → `/private/var`); these tests pass on Linux CI. If those are the
   only failures and every module the iteration actually uses passes, the
   engine counts as healthy — record the caveat in the report instead of
   marking the qa stage failed.

   Load the ledger and prepare the iteration from a clean checkout
   synchronized with main (private checkout path is an example):

   ```sh
   PYTHONPATH=.github/growth python3 - <<'PY'
   from pathlib import Path
   from private_memory import load_ledger
   from subscription import prepare
   root = Path.cwd()
   store = load_ledger(Path("../puzzleten-growth-private/memory/ledger.json"), root)
   prepared = prepare(root, store)   # optional: gsc_files={"pages": Path(...), ...}
   PY
   ```

   **Search Console data:** when the private repository has
   `analytics/gsc/<date>/` folders, pass the newest one as `gsc_files`
   (its `analytics/README.md` shows the exact mapping) so scoring and
   measurement use real impressions and clicks instead of unknowns.
   If the newest folder is older than today and the owner's GSC key is
   available on this machine, refresh first with
   `python3 analytics/fetch_gsc.py` in the private checkout — it is a
   no-op when today's folder already exists (at most one fetch per day)
   and must never run with new or committed credentials. Check
   that export's `filters.csv` date range and treat pages absent from it as
   unmeasured, never as zero-demand.

   Also record: open and recently merged PRs, latest CI conclusions (missing
   CI is unknown, not passed), and dated owner-provided GA/GSC snapshots when
   available (use privately; never publish raw private analytics). Record
   every unavailable input explicitly.

2. **Preflight.** Before researching any new-product idea, screen its route
   and known aliases with `research_preflight.screen_new_product` against the
   fresh inventory. Existing products are not "new" opportunities; redirect
   them to optimization, localization or content expansion. Check the ledger's
   decision history: previously implemented, rejected or dropped items must
   not be proposed again as new opportunities.

3. **Research.** Perform the four-role comparative research defined in
   [METHODOLOGY.md](METHODOLOGY.md). Capture evidence and sources with dates
   as you go, not retroactively.

   **Checkpoint reporting (owner-approved 2026-12-16).** Do not go silent
   until the final report. At each of these points, present a short interim
   summary so the owner can read along and redirect mid-run when the session
   is interactive:
   - after **each role** completes: its top findings, the reasoning, and what
     was rejected and why;
   - after **scoring** (stage 4): the ranked results table;
   - before **finalizing recommendations** (end of stage 5): the intended
     shortlist.
   When running unattended (including runs driven by another agent or a
   scheduler), do not wait for responses at checkpoints: record each
   checkpoint summary as you reach it and include them, in order, inside the
   final report so the owner can replay the run's reasoning.

4. **Validation and scoring.** Import research results through the engine so
   validation, deterministic scoring and ranking actually execute:
   `subscription.import_research(root, store, prepared, batches)` with the
   role-to-list JSON in the opportunity schema (see `test_growth.py`). The
   checkout must not change between `prepare` and `import_research` —
   `import_research` re-runs `prepare` and requires a bit-identical context;
   if anything changed (even untracked files), run `prepare` again. Execute
   the deterministic code natively whenever code execution is available. Only
   if it is genuinely unavailable may scores be calculated manually, and then
   they must be labeled as non-native evaluation. Never silently change the
   scoring weights.

5. **Guardian.** Build review packets with
   `subscription.semantic_requests(report, inventory, store)` — pass the same
   revision's inventory, e.g. `prepared["inventory"]` — and complete semantic
   review, then `subscription.finalize`. Review each
   candidate against actual current source code, repository rules, peer
   proposals and approved preferences. Never claim an automated gate passed
   unless it was actually executed and its result verified. Missing or
   uncertain review blocks approval; that is intended.

   `finalize(root, store, report, findings)` expects `findings` keyed by
   opportunity id. Each entry copies the `fingerprint` from the matching
   `semantic_requests` entry and covers all five dimensions
   (`semantic_duplicates`, `reuse`, `impact`, `seo_privacy_security`,
   `preferences`), each as `{"status": "clear"|"concern"|"unknown",
   "reason": "..."}`:

   ```json
   {"<opportunity-id>": {
     "fingerprint": "<semantic_requests[id]['fingerprint']>",
     "findings": {
       "semantic_duplicates": {"status": "clear", "reason": "..."},
       "reuse": {"status": "clear", "reason": "..."},
       "impact": {"status": "clear", "reason": "..."},
       "seo_privacy_security": {"status": "clear", "reason": "..."},
       "preferences": {"status": "clear", "reason": "..."}}}}
   ```

   Any status other than `clear` blocks that packet
   (`semantic_review_required`) for owner escalation. In a single-agent run
   the same agent writes and reviews these findings; the owner accepts this
   self-review (standing practice, confirmed with iteration 5, 2026-12-17)
   provided every reason is grounded in the current source and recorded per
   dimension. Key names to expect in engine output: ranked candidates carry
   `scoring` (with `score_lower_bound`/`score_upper_bound`) and
   `technical_precheck`; each Guardian packet carries its candidate under
   `packet["opportunity"]`.

6. **Report.** Produce the report defined by the output contract in
   [METHODOLOGY.md](METHODOLOGY.md), including the completion status from
   `research_preflight.completion_status` with observed per-stage results.
   Record the wall-clock start and end time of every stage as you go, and
   include a stage-timing table (stage, duration) in the report, so
   iterations can be compared and slow stages identified from measured data.
   Its canonical stage keys map onto this runbook as follows: `inputs`,
   `inventory` and `qa` are parts of stage 1 (context/PR/CI retrieval,
   inventory scan, test-suite sanity); `market_research` and `comparison` are
   stage 3; `scoring` is stage 4; `guardian` is stage 5; `portfolio` is the
   proposed delta of stage 7. Number the iteration as the last iteration in
   the private `portfolio/state.json` history plus one (any different number
   mentioned in historical contract text is superseded by this rule).

7. **Owner review and persistence.** Draft the report file outside both
   checkouts (for example in a scratch directory); copy it into the private
   `reports/` directory only together with the owner-approved ledger and
   portfolio commit. Present recommendations and the questions
   requiring owner decisions. Propose the ledger events (decisions) and
   portfolio delta, but persist them to the private repository only after
   explicit owner approval. If research surfaced competitors (new or
   re-checked), update `competitors/registry.json` in the private repository
   per its README as part of the same persistence commit. An owner approval given in conversation must be
   recorded as a ledger decision event; chat history is not durable state.
   Implementation handoff happens only after a recorded approval, through the
   Guardian gate and `codex_prompt.build_prompt` — never directly from a
   research report.

## Token budget discipline

Research value concentrates in web evidence and in executing the
deterministic code; most waste is context handling. On a limited budget:

- **Never load the full inventory JSON into model context.** It is ~250KB.
  Query it with code (the engine consumes it natively; filter with Python or
  jq for anything else).
- Redirect verbose command output to files and read only summaries or tails;
  several validators print large JSON reports.
- For optimization research, grep or script over page sources; read a whole
  file only when a found location needs surrounding context.
- Screen candidates cheaply first (preflight, ledger decision history, a
  single SERP look) and spend deep research only on survivors. Dropping a
  weak candidate early is budget discipline, not laziness.
- Do not re-read documents already loaded this session; the three growth docs
  plus the private context are designed to be read once.
- If the budget runs low mid-iteration, finish fewer roles properly and
  report PARTIAL rather than thinning the evidence of all four.

## Safety rails

- No modification of site files, routes, tests, contracts or workflows during
  research. Implementation is a separate, separately-approved activity.
- No paid APIs or new paid services. The OpenAI adapter (`research.py`, see
  the optional paid path in [README.md](README.md)) requires separate explicit
  owner authorization; it is not part of this runbook.
- Keep private-repository content, analytics and owner memory out of the
  public repository, public CI logs, public artifacts and PR text.
- No fabricated search volumes, traffic forecasts, competition metrics or
  revenue estimates. Distinguish facts, qualitative proxies, estimates and
  assumptions.
- No merge, deploy, or automatic persistence. Approval is not evidence of
  implementation, and implementation is not evidence of impact.

## Definition of Done

An iteration is COMPLETE only when every stage above finished with observed
evidence. When a stage fails: record the stage, the attempted operation and
the observed error; continue independent stages; report PARTIAL (some stages
completed) or BLOCKED (no meaningful progress possible). Never claim
completion based on plans, intentions, unexecuted checks or invented evidence.
