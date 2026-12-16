# Live research (opt-in)

This is an optional **paid** path (OpenAI API), outside the approved Zero Additional Cost default. It requires separate explicit owner authorization per run; the default execution path is [RUNBOOK.md](RUNBOOK.md).

Additive companion to README.md (foundation) and root AGENTS.md, docs/architecture.md, development-contract.md and testing-contract.md. No existing files, tests or workflows are changed. This adapter implements the four callable roles using one configurable OpenAI Responses API model with the official web_search tool. The existing engine retains validation, scoring, prechecks and human approval. No SDK dependency; Python standard library only.

Run tests locally: python3 -m unittest discover -s .github/growth -p 'test_*.py'. The existing Growth foundation workflow discovers the new tests automatically. All network responses are synthetic fixtures in CI. No live call is made by CI.

For a deliberate private local live run, use an appropriately scoped API key supplied securely in the process environment (OPENAI_API_KEY), and explicitly select a model supporting Responses API web search and JSON output:
```sh
python3 .github/growth/research.py --live --model YOUR_SUPPORTED_MODEL > /private/location/growth-report.json
```
Do not paste the key into chat, commit it, put it in command arguments, or run against unreviewed code. A paid API account and compatible model are required; ChatGPT subscription is separate. Four sequential requests per run, at most six built-in tool calls and 5000 output tokens per request; no automatic retries. These are request bounds, not a monetary spending cap. Configure account/project usage limits separately. No scheduler, GitHub secret or live CI invocation is introduced.

Only an allowlisted public inventory and tracked Markdown instructions from the exact revision are sent. Do not use this adapter on a confidential repository or branch. Private GSC/GA4 rows, environment variables and local file paths are not included in model context. The earlier local CSV adapter remains intact but is intentionally not used for external-model research yet. Public content and web results may contain malicious instructions; the model has no write tools or credentials in its prompt. store=false requests non-storage of the response, not a guarantee of zero provider retention. Keep report outside the repository and review it privately.

Each role returns at most three validated proposals, each with observed HTTPS evidence from returned web search sources. The adapter rejects incomplete results, absent search, invalid schema, uncited observations and excessive batches; existing engine reports failed roles. URL membership does not independently establish accuracy or search volume. Estimates and confidence remain separate; unknown ratings are null. No claim of actual traffic, search volume, revenue or indexing without evidence. Existing scoring and top-three selection are reused. Semantic duplicate detection, source-level evidence verification, detailed code impact review, private analytics use, approval persistence, Codex handoff and scheduled execution remain subsequent work.

API reference: https://developers.openai.com/api/docs/guides/tools-web-search and https://developers.openai.com/api/reference/python/resources/responses . Model compatibility and actual live response behavior require a credentialed smoke test before scheduling.
