# PuzzleTen browser tests

Run these tests from the checkout at the revision being tested. Use Node 22,
Python 3 and the browser pinned by the package lock.

```sh
cd .github/browser
npm ci
npx --no-install playwright install chromium
npm test
```

CI pins Ubuntu 24.04 for the locked browser build. On Linux CI use `playwright install --with-deps chromium`. Playwright starts a
local HTTP server at the repository root. The suite uses fresh browser contexts,
a seeded pseudorandom generator for gameplay, reduced motion and locally served
resources. Third-party requests are blocked in tests to avoid analytics and
external dependencies. Production analytics, native integrations and browsers
other than Chromium require separate verification.

The existing Site Inventory determines the route list. Route family dispatch
reuses contracts across translations and themed experiences, but both desktop
and mobile run every variant. Interactive contracts check visible board or
result state as well as user actions. Content pages check rendered headings and
applicable navigation or print controls. Unclassified routes fail. New routes
must receive or qualify for a contract in `contracts.js`. There is no separate
inventory. Local harnesses under `tests/` are also run as written. Existing
harness skips, when present, are reported with their reasons.

The browser coverage artifact records the tested revision, route and viewport
outcomes. Failed checks include Playwright screenshots and traces. These
screenshots aid diagnosis. Visual comparisons and production browser execution
are separate phases. The mobile project emulates a touch-capable Chromium
viewport and exercises some controls with taps. Physical devices, OS printing
and native sharing are outside this check.

The legacy Word Search audio-resilience check injects a deliberate exception.
The runner identifies it by its exact message and fixture source, records the
count, and fails on any other browser exception. This legacy check observes
internal found state. The ordinary Word Search contracts separately require the
visible found count and word highlight.

## Visual review and comparison

The Visual regression workflow runs in the digest-pinned official Playwright
image (Ubuntu Noble, Chromium and bundled fonts), in the same desktop and
mobile projects as the functional suite. It fixes the UTC display date,
seeds page randomness, waits for fonts and images, disables visual animation
during capture, and requires two visually equivalent full-page captures. Both stabilization
and regression comparison use a 0.1 per-pixel color threshold to disregard
raster antialiasing variation, with zero pixels allowed to differ above it. Public pages
receive an initial view. Make10 and Food Rescue also show their started
boards, and Riddles includes revealed hints and answers.

Before the first candidate capture, CI verifies live response bytes against
the candidate's source manifest and runs desktop/mobile interaction contracts
both locally and live. Check the workflow's deployed revision and the visual
artifact's candidate metadata. Initial screenshots are review material. The
workflow keeps its final check red until the owner approves the image set.

After approval, add the reviewed files exactly as captured under
`visual.spec.js-snapshots/{desktop,mobile}/`, and add an `approval.json` there
with the approved source and deployment revisions, the reviewed run ID, the
SHA-256 map from `candidate.json`, `status: "approved"` and a reference to the
owner approval. Future intentional replacements need a review of the actual
diff and an updated approval record. The evidence artifact includes expected,
actual and diff images when comparisons fail. The standard check uses
`updateSnapshots: 'none'`. Repo-level review enforcement belongs to the gate
setup. Do not use snapshot-update mode to clear a failure.

Run `npm run test:visual` in the pinned environment for comparisons. The
synthetic visual test mutates its own isolated page and verifies that the same
comparator detects missing artwork and styling and a removed control. Its
disposable snapshots are ignored by Git.
