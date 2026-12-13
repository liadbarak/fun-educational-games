# Private Git ledger integration

Additive to OWNER-MEMORY.md and all repository contracts. The separate owner-controlled private repository is the source of truth for the Git-backed MVP; the existing local SQLite mode is preserved unchanged and is independent (no automatic synchronization). Only approved summaries and scoped decision records belong in the Git ledger; never commit secrets, raw chat transcripts, personal data or private analytics. Git history retains previous versions.

Schema: JSON object with schema_version 1 and ordered events. Preference events contain id, date (ISO), type preference, action accept/supersede/retire, scope (global or existing agent role), key and text. Decision events contain id, date, type decision, scope, opportunity_id, outcome and reason. Append new events after explicit owner approval; do not rewrite prior events. IDs unique, transitions validated; semantic conflicts require human review. The adapter is read-only.

Use a separate private checkout outside the public checkout. Verify repository visibility and access controls before storing data. No tokens, GitHub API calls, or cross-repository checkout are added to public CI. Existing connector can update the private ledger during an authorized conversation; no automatic conversation ingestion. Future private runner and authentication are separate work. Current loader deliberately refuses all GitHub Actions execution until that boundary is designed.

In a trusted local process import private_memory.load_ledger(path, public_root) for context, or run_private(root, ledger_path, provider, as_of, allow_external=True) for opt-in personalized research. The existing feedback adapter sends approved summaries only, not decision reasons. External model sharing requires separate explicit consent; private Git storage is not permission to disclose to a provider. Use reviewed nonsensitive summaries only. No live run is performed here.

Existing Growth foundation CI discovers synthetic tests automatically. No private data in public repository, tests or artifacts. No site files or existing workflows changed.
