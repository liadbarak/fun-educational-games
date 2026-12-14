# Deterministic Codex handoff

Additive to AGENTS.md, docs contracts, GUARDIAN.md and PRIVATE-MEMORY.md. No existing site files, workflows or entry points changed. build_prompt(root, review, decisions, store) uses a fresh inventory from the clean current checkout, verifies the exact revision and owner preference digest through require_approval, checks the technical precheck and semantic status, verifies tracked context paths, and renders a fixed template. Same inputs yield identical output; no LLM or external calls. It returns text only and does not invoke Codex, create a branch, write files, merge or deploy.

Trusted caller must load the latest authenticated private decision history and current preferences; no authentication, persistence or remote-main freshness proof is introduced here. Ensure checkout is synchronized with current target branch before calling, and recheck immediately before implementation. Changes require renewed approval. Review the generated prompt privately before handoff: approved scope and rationale may themselves contain sensitive content. Raw preference lists, semantic review text and decision reasons are not copied into the prompt. The recipient must read current repository and module instructions, inspect actual source, and stop if scope or revision changes. Full source impact review and tests are still mandatory. Do not put private output into public CI or PRs.

Existing Growth foundation workflow discovers six synthetic tests automatically. Run python3 -m unittest discover -s .github/growth -p 'test_*.py'. No live model or Codex execution in CI. End-to-end private runner, trusted decision persistence and actual handoff delivery are separate steps.

The generated handoff includes the Guardian's inventory-derived quality context.
It requires a browser contract for each new route and an applicable visual
comparison plan. Run desktop and mobile checks and report the actual tested
revision, outcomes and gaps in the PR.
