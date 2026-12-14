# Deterministic site inventory

Read the root AGENTS.md and docs contracts before changing this tool. It is isolated from browser runtime, uses only Python's standard library and Git, and never changes tracked files. No LLM, secrets, external API, or generated JSON committed to Git.

Run from the repository root:
```sh
python3 -m unittest discover -s .github/inventory -p 'test_*.py'
python3 .github/inventory/scan.py > /tmp/site-inventory.json
```
The scanner resolves a commit once and reads tracked blobs from that commit, including on dirty checkouts. Use --revision with a trusted local Git revision if necessary. Output is sorted JSON with schema_version and commit_sha; same commit and scanner version produce identical bytes. Redirect output outside the published source tree. The workflow tests and regenerates on PRs, pushes to main and manual dispatch; output is an Actions artifact, retained for 14 days. Future growth runs must regenerate from their own checkout rather than assume an old artifact is current.

## Consumer contract
pages contains source paths, routes, declared language, family, module, title/headings, canonical and hreflang, sitemap membership, robots meta noindex, homepage links, direct local HTML assets and shared references, and discovered module documentation. families groups locale-prefixed variants by source route. documentation, test_files, workflows and shared_files are repository-level discovery lists. Features and test coverage are not inferred; a consumer may inspect module docs/source for semantic meaning. No hand-maintained list of games. Exclusions are explicit infrastructure directories and root Google verification files; new layouts may need a rule change. The schema validator checks structural invariants; it is not an exhaustive JSON Schema implementation.

quality_findings reports existing inconsistencies without fixing them or failing CI solely because findings exist. Structural failures fail the run. Findings are candidates for owner review, not SEO or deployment conclusions. Direct asset references are not a transitive dependency graph. JS-generated links, robots.txt rules, live availability, analytics and Google indexing are outside this version. A page can exist without being indexed or published.

Source is under .github/ and no generated files are placed in the site tree by CI. GitHub Pages publication settings are not verified by this tool; verify exclusions before relying on them for confidential data. The inventory contains only public source-derived information. Do not add private analytics or credentials.

## Asset integrity and source manifest

Inventory adds dependency paths and source-to-resource edges per route. It
discovers literal HTML references (including image source sets), CSS URLs and
imports, literal relative or absolute JS module imports, and declared runtime
assets. It checks local link targets, tracked paths and casing, empty files,
SVG/XML/JSON parsing and supported content types. Computed URLs, CSS escapes,
import maps, inline module imports, fragment targets and browser-injected
assets need further coverage.

The source manifest lists expected experience routes and tracked runtime
resources with byte sizes, SHA-256 hashes and allowed MIME types. It includes
referenced dependencies even in excluded folders. The manifest describes
expected bytes from Git. Actual Pages artifact contents and unintended
publication require separate verification.
