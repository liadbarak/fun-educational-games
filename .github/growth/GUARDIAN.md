# Technical Guardian and Human Approval

Additive companion to AGENTS.md, docs contracts, growth README and PRIVATE-MEMORY.md. No site code, existing entry points, tests or workflows modified. Review the report against a fresh inventory from its exact revision. review_batch reuses deterministic route/policy checks and detects overlapping proposed routes; ambiguous routes are blocked. Optional semantic reviewer checks duplication, reuse, impact, SEO/privacy/security and approved preference alignment. Missing, invalid or uncertain review blocks approval. Model review is advisory; catalog/documentation cannot prove full source compatibility. Detailed code inspection and regression testing remain required before implementation.

Use review_batch(report, inventory, store, reviewer) with the existing private ledger or local memory store. Semantic reviewer uses the existing provider transport without web/write tools, only after explicit external-sharing consent; review and minimize the supplied proposal and approved preferences. No raw feedback/analytics input required. Keep all review packets private.

record_decision requires explicit owner confirmation, captures reason and binds to exact packet fingerprint and source commit. require_approval checks current commit, current preferences, packet integrity and latest decision; changes invalidate approval. Persist full version-bound decisions in a separate private approval log in chronological order; feedback_event produces a compatible event for the existing private memory ledger, not an approval token. The caller must authenticate owner and protect logs against tampering; hashes are not signatures. No automatic persistence or trusted identity service, no new GitHub permissions. No existing research entry point authorizes implementation; future Codex handoff must call this gate with trusted private records. No automatic PR or deploy.

Existing CI discovers synthetic tests; no live calls, private data or new workflow. Local command: python3 -m unittest discover -s .github/growth -p 'test_*.py'. Semantic model behavior requires a credentialed test. Private execution and automatic feedback capture remain separate work.

## Quality coverage context

New review packets include affected routes (including inventoried locale
siblings), observed asset dependencies and proposed routes needing a browser
contract. The handoff recomputes this context from the approved revision.
Implementation must still discover indirect consumers, expected functional and
visual changes, protected behavior, required coverage and regression risks,
then report actual validation and any gaps. Quality checks remain deterministic
and independent of private Growth inputs.
