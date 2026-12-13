# Global regression workflow

Supplements root AGENTS.md and docs/testing-contract.md without replacing existing tests or workflows. The workflow runs every PR, main push and manual dispatch without path filters. It executes the existing Node suites, riddles checks, Sudoku validation, tracked JS syntax checks and inventory tests. On PRs it runs the existing suite against the exact base SHA in a separate baseline job, so existing failures are visible. Failed checks remain failures; no continue-on-error. Manual dispatch runs the candidate suite only.

The candidate also uses the deterministic inventory scanner to compare source-level findings and removed routes against the target revision (or previous main on push). New findings or removed routes fail the check. Existing findings are reported separately in the JSON artifact; they are not erased or treated as new regressions. Deliberate route removals or new findings require explicit owner review and an intentional change to the relevant contract, not an automatic bypass. The existing scanner limitations apply: this does not test live indexing, JS-generated links, or all SEO behavior. The delta covers discovered locale families, including Spanish variants missing from the older utility localization test. It does not replace that test.

Run locally from the repository root:
```sh
python3 -m unittest discover -s .github/regression -p 'test_*.py'
python3 .github/regression/check_inventory.py --base <base-commit-sha>
```
Run the existing commands in docs/testing-contract.md as well. The workflow reports step outcomes in Actions; the comparison JSON is uploaded even if the comparison fails. Browser HTML harnesses are not executed by this workflow; syntax checks are not browser tests. Browser/mobile and production validation remain required where relevant.

This change does not configure branch protection. To make the candidate check mandatory before merge, the owner must configure the appropriate required status check after verifying the first run. Existing workflows and tests remain unchanged. No runtime assets, private data or generated artifacts are committed.
