# Development contract

Supplements [AGENTS.md](../AGENTS.md) and existing module instructions. Preserve those instructions in full. Escalate conflicts to the owner.

## Before implementation
Record the objective, current revision, approved scope, existing functionality and alternatives (reuse, extension, or isolated module). Check current code, routes, sitemap, related content, tests and relevant instructions for duplication and dependencies. A growth proposal must distinguish observed evidence from estimates, and must not confuse an unindexed page with absent functionality.

## Compatibility and isolation
- Default to adding a new module or a backward-compatible extension; keep existing behavior and defaults intact. Reuse shared components where appropriate without forcing changes to unrelated consumers.
- Protect URLs, query parameters, local storage keys, game rules, records, data schemas and stable IDs, analytics event names and payload meanings, and existing accessibility and mobile behavior.
- Avoid unrelated changes to shared files. If a shared change is needed, list its consumers, explain why isolation is insufficient, obtain approval for material scope expansion, and test affected consumers.
- Do not delete or overwrite existing documentation, tests, or content to make a change easier. Add guidance as needed; explicitly approve any necessary contract migration.
- Keep dependencies minimal and avoid introducing external runtime requests without a justified, approved need. Do not collect user-entered names, generated words, or other private inputs in analytics. Follow module-specific privacy rules.

## SEO, localization and monetization
Preserve existing metadata, internal linking, crawlability and routes. For approved new public pages, evaluate discoverability, unique useful content, correct canonical URL, sitemap entry, relevant links and structured data where appropriate. Avoid duplicate/thin pages and keyword stuffing.
For localization, keep English and other existing locale behavior intact. Reuse underlying logic, provide localized user-facing copy and metadata, and verify reciprocal hreflang, self-canonical, language attributes and links across affected variants. Update only the necessary existing references; verify the full affected language family.
Keep current analytics conventions and validate event semantics. Advertising remains disabled unless separately approved after privacy, consent, audience and policy review; do not assume all pages are suitable for ads.

## Review and approval
Research and planning do not authorize implementation. Owner approval is required for the scoped implementation before a branch/PR is created; merge/deploy are separate decisions. Recheck scope if new dependencies or conflicts emerge. Never commit secrets, API keys, private analytics exports or personal data. Keep future automation source and generated internal outputs separate from public runtime and verify deployment exclusions.
PRs must include scope, rationale, files changed, existing behavior protected, relevant documentation references, acceptance criteria, actual validation results and limitations. Review the diff for unrelated changes or deletions.
