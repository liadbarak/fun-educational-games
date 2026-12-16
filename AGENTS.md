# PuzzleTen — agent entry point

## Purpose and scope
PuzzleTen is a static, browser-based collection of games, utilities and content for a broad audience. Grow useful organic traffic and sustainable monetization without sacrificing existing user experience, privacy, correctness or maintainability. AdSense preparation is not authorization to enable advertising.

## Growth research iterations
To run a Growth Engine research iteration (read-only market/SEO research, no site changes), follow [.github/growth/RUNBOOK.md](.github/growth/RUNBOOK.md).

## Required context routing (before proposing or implementing changes)
1. Inspect the current target branch, relevant source, existing routes, dependencies, tests, and all applicable repository and module instructions. Do not rely on a stale inventory or previous conversation.
2. Read [architecture](docs/architecture.md), [development contract](docs/development-contract.md), and [testing contract](docs/testing-contract.md).
3. Read the README and any other guidance in every affected module, including dependencies and consumers of shared code. Discover nested instructions and relevant tests rather than assuming this list is exhaustive. For new games, examine the closest existing module; for localization, inspect the existing English and translated routes; for content, inspect the existing content bank and validation rules.
4. Preserve all existing instructions. These documents supplement, not replace, module guidance. If instructions conflict, or the task requires a change to an existing contract, report the conflict and obtain explicit owner approval before proceeding. Do not silently resolve it by deleting or weakening a rule.
5. Identify the approved scope, files expected to change, reuse opportunities, affected consumers, invariants and test plan. If scope is unclear or must expand materially, stop and request approval.

## Non-negotiable guardrails
- Prefer additive, isolated changes and reuse existing capabilities. Do not alter existing behavior, routes, data contracts, analytics, styling or settings unintentionally. Changes to shared code require explicit impact analysis and regression checks.
- No unrelated refactoring, dependency upgrades, mass translations, SEO rewrites, ad activation, or removal of existing instructions or tests.
- Preserve public URLs, canonical/hreflang relationships, internal links, accessibility, privacy and stable identifiers unless a specific change is approved.
- Research agents are read-only with respect to site code. Obtain owner approval for an implementation proposal before creating an implementation branch or PR. Never merge or deploy on the owner's behalf without explicit authorization.
- Run the applicable checks in the testing contract; report actual results, failures and unrun checks. Never claim unexecuted checks passed, or weaken tests to obtain a pass.

## Handoff
Every implementation prompt and PR must reference this file and relevant module guidance at the current revision; identify the approved objective and scope, reuse plan, protected existing behavior, acceptance criteria, required tests, and residual risks. Review the diff against the approved scope before requesting review. Update relevant documentation additively when introducing a capability.
