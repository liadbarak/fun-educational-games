# Testing contract

Read [AGENTS.md](../AGENTS.md) and affected module instructions first. This contract adds validation expectations without removing any existing checks.

## Baseline and candidate checks
For runtime changes, establish a baseline on the target revision, then run the same applicable checks on the candidate. Record existing failures separately from regressions; do not suppress failures or weaken assertions. For documentation-only changes, verify links, consistency and the diff; runtime checks may be marked not applicable with rationale.

From the repository root, with the appropriate Node.js version (existing CI uses Node 22):
```sh
node --test tests/*.test.js
node --test riddles/*.test.js
node riddles/validate.js
python3 tests/sudoku-difficulty.py
git diff --check
```

Run these repository-wide model/data checks for runtime changes, plus module-specific commands documented in READMEs and workflows. Discover additional suites as they are added. Use Node syntax checks for changed JavaScript where appropriate. Do not assume the listed commands currently pass: run and report them. Some browser tests are separate from Node tests.

## Browser and integration validation
Serve the repository root over HTTP (for example, python3 -m http.server) and use tests/index.html and relevant existing browser test pages under tests/. For affected modules, check the actual user journey on desktop and mobile, including keyboard interaction where relevant, restart/settings, storage failures, and existing defaults. Shared code changes require checks of all affected consumers, including localized pages. Automated browser regression coverage is a future improvement; do not describe manual checks as automated.
For changes affecting discovery or localization, verify page existence, canonical, hreflang reciprocity, sitemap/robots, links, metadata, assets and relevant existing route behavior. Confirm production HTTP/metadata after an authorized deployment, not before.
For analytics changes, verify event names, payload meaning, triggers and privacy. For data/content changes, run applicable validators and editorial review. Preserve stable IDs and existing data contracts.

## CI and evidence
Existing workflows under .github/workflows/ have module-specific path filters. Inspect them and do not assume they execute the whole suite. A global regression workflow is a separate proposed change, not introduced by this document.
Record commands, target revision, pass/fail results and counts when available, browser checks, baseline failures and checks not run with reasons. Report blockers rather than marking them passed. Before requesting review, inspect the final diff for scope and unintended modifications. No automatic merge/deploy; unresolved regressions block readiness.

## Source asset and production integrity

Global Regression compares the Site Inventory dependency graph and source
manifest with the target revision. See the
[inventory contract](../.github/inventory/README.md) for discovery boundaries.
Use the manual [production verification workflow](../.github/regression/README.md)
on main to verify decoded body integrity against the successful deployment's
source revision. Report the tested revision, failed paths and remaining
artifact, functional and visual checks.

## Automated browser contracts

Global Regression also runs the [browser suite](../.github/browser/README.md)
against the actual site served from the integrated checkout. Each discovered
public route must resolve to an applicable browser contract. Reuse interaction
flows across locale and theme variants and verify each variant. Include the
contract and scope of visual coverage in new-page PRs.

## Visual baseline review

Review initial desktop and mobile screenshot candidates only after local and
production checks pass. Approve intentional appearance changes explicitly
against their visual evidence. The standard visual job compares with
version-controlled approved references and does not update them. See the
[browser testing guide](../.github/browser/README.md).
