# Growth Engine Foundation

To execute a research iteration, follow [RUNBOOK.md](RUNBOOK.md); this file describes the engine's architecture and boundaries.

Read root AGENTS.md and docs/architecture.md, development-contract.md and testing-contract.md first. This is an isolated read-only foundation, not a live LLM system. No site files or existing workflows are changed. Python standard library only. No secrets, APIs, network calls, scheduled research, PR creation or deployment.

## Sources
Reuse .github/inventory/scan.py on each run, with commit provenance. GSC CSV adapter supports explicit kind-to-file mappings for pages, queries, countries, devices, search appearance, performance chart (daily/hourly), indexing chart, critical/noncritical issue lists, filters and metadata. The Hebrew and English headers are mapped to stable English keys; numeric fields are typed, CTR is a ratio, blanks remain null, and date/hour values retain their exported representation. Timezone header and filter values are retained, not guessed. No country-language mapping is inferred. Empty tables differ from missing/invalid tables; malformed tables are isolated. Never sum across independent report dimensions or join them as raw events. Missing analytics does not imply zero traffic. GA4 currently has an optional provider contract only, not a CSV or API implementation. GSC API and GA4 live access are deferred.

## Agent interface and workflow
Four injected callable slots: new_games, optimization, localization, content_expansion. Each receives an isolated JSON-compatible context of inventory, optional sources, objective and context document paths, and returns a list of opportunity dictionaries. See test_growth.py for synthetic examples. IDs, scope, rationale, target/proposed routes, evidence (observed vs estimate), confidence, six ratings (0–5 or null), risks, policy risk and success metric are required. Evidence is supplied by the caller and is not independently verified by this foundation. Future live agents must research and cite sources, label estimates, inspect relevant current source/README, and use actual date ranges and data freshness. No live agent is registered in this PR.

Weights: traffic 30, demand vs competition 20, indexability 15, monetization 15, low effort 10, long-term value 10. Deterministic score bounds and coverage preserve unknowns; confidence is separate and not a statistical probability. Stable ordering uses lower bound, coverage, ID. Exact duplicate IDs are rejected; semantic deduplication and evidence verification are deferred. Up to three eligible recommendations are returned. Failed/missing agents are reported, not replaced with invented ideas. A route/policy precheck and context references are not a full Technical Guardian; human review remains mandatory before development. No prompt generation or PR creation is implemented.

## Privacy and execution
Run private data locally outside the checkout, with output kept outside the checkout. Never paste data into GitHub Actions input, logs, issues or artifacts of this public repository. Future model access requires explicit review of data minimization and credentials. The new CI uses only synthetic fixture data and a source-only smoke test, uploads no analytics artifacts and has read-only repository permissions. No GitHub Pages exclusions are assumed for confidential data.

Run from repo root:
```sh
python3 -m unittest discover -s .github/growth -p 'test_*.py'
PYTHONPATH=.github/growth python3 -c 'from engine import run; from pathlib import Path; print(run(Path.cwd()))'
```
The latter runs with no optional sources or agents, returns no opportunities and does not write anything. For a private local run pass gsc_files={"pages": Path("/private/export/pages.csv"), ...} to run(); keep the result private. This foundation provides contracts and deterministic orchestration; next PR can add actual research adapters/agents and secure private execution once approved. Existing global regression remains separate and unchanged.
