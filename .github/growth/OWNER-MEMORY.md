# Owner memory and feedback (private local MVP)

Additive companion to AGENTS.md, docs contracts, README.md and LIVE-RESEARCH.md. Existing rules and research behavior remain unchanged. SQLite in a dedicated directory outside every Git checkout; Python standard library. No database, real owner preferences, feedback, secrets, or generated reports in Git or public CI. CI discovers synthetic tests automatically.

Create a dedicated local directory with mode 0700, e.g. mkdir -m 700 "$HOME/.puzzleten-private". Use database path "$HOME/.puzzleten-private/memory.db" (0600). This is filesystem access control, not encryption; use encrypted local storage and private backups as appropriate. Do not sync to public/shared locations. Keep command output private.

All commands use python3 .github/growth/feedback.py --db "$HOME/.puzzleten-private/memory.db" COMMAND [options]. Input text/JSON via stdin, not command-line arguments. Commands:
- capture: local import of JSON {feedback:"...",candidates:[{key,scope,text,kind,confidence,evidence}]} with evidence exact excerpt of feedback. Can import owner-reviewed seed candidates without a model.
- extract --model MODEL --allow-external: send only the deliberately supplied, reviewed feedback text to the configured OpenAI API (no tools), validate exact excerpts and save pending candidates. Do not supply whole chat exports, secrets or personal details.
- pending: list candidates; review --id N --action accept|reject|supersede reads a reason from stdin. All candidates require explicit review in this conservative MVP. Rules cannot become active preferences; change actual repository rules only via separately approved contract change. Situational candidates cannot become active; record a decision instead.
- decision --opportunity ID --role ROLE --action approved|rejected|revise|deferred reads reason from stdin. This is historical information only, not authorization to implement.
- context --role ROLE: active global/role preferences and last 20 applicable decisions; history: complete private ledger.
- research --model MODEL --allow-external: optional personalized research. Sends only approved preference summaries scoped to each role alongside existing public context, not raw feedback, evidence excerpts, review reasons, decision history or private analytics. Even approved text may contain sensitive information; review and minimize before explicitly enabling. Web-enabled model could reproduce text in searches despite instructions; do not use with confidential preferences. Keep report private. No automatic external calls, no scheduler.

Append-only feedback, candidate, review and decision records; active preferences derived from review order. Exact same scope/key requires explicit supersession, preserving history; semantic conflicts across keys require owner review. No automatic rule edits, scoring changes or approval bypass. No automatic access to ChatGPT conversations: manually supply a selected excerpt or import candidate JSON until a separately approved capture workflow is implemented. No live API tests in CI; fixtures only. The existing research.py entry point remains public-context-only.

Run tests: python3 -m unittest discover -s .github/growth -p 'test_*.py'. No site/runtime changes. The store assumes a trusted local OS/user and dedicated private directory; not a multi-user service or encrypted database.
