# PuzzleTen merge and Pages artifact gates

This workflow builds a non-publishing, Pages-compatible shadow archive against
the exact checked-out revision. PR runs require GitHub's integrated merge
candidate with the event's base and head as its first and second parents.
The workflow grants repository read access and has no publication step.

## Artifact policy and evidence

The shadow builder reuses Site Inventory's source manifest. The archive
includes the 65 experience routes, shared dependencies, locale variants,
sitemap, robots, icons, ads.txt and the Google verification page identified
by Inventory. The inventory's direct and declared runtime dependencies are included. A
reference to an excluded support file fails the shadow build.
The Riddles validation CLI is excluded because it is test tooling. The custom
domain remains a Pages setting. The authenticated current Pages artifact did
not contain a CNAME file. The shadow archive packs static Git blobs directly
because the audited runtime files were byte-identical after the managed Jekyll
build. There is no permitted runtime transformation at present.

Archive member order, modes, ownership metadata and timestamps are
deterministic. The validator opens the finished tar without extracting it and
checks public paths, exact decoded file sizes and SHA-256 hashes against the
separate expected manifest. Unexpected files or directories, invalid names,
duplicate paths, links, empties, missing members and corrupt or truncated
archives fail. The package is uploaded only after successful verification.
The report records the archive hash. Build inputs and logs stay outside the
package. Check any planned removal from the current published file set before
changing Pages publishing settings.

To build and verify a local package, use a directory outside the checkout
for these outputs:

```sh
python3 -m unittest discover -s .github/pages -p 'test_*.py'
python3 .github/pages/artifact.py build --revision HEAD \
  --archive /tmp/puzzleten-artifact.tar --manifest /tmp/puzzleten-manifest.json
python3 .github/pages/artifact.py verify \
  --archive /tmp/puzzleten-artifact.tar --manifest /tmp/puzzleten-manifest.json
```

### Observed current publication

An authenticated download of the managed Pages archive for commit
`758fb1e6ab0e67d2a11689b152477b0fb2fe4af8` contained 292 files.
All 214 paths in the source manifest matched their Git bytes. The other 78
include test harnesses, validation and design tools, Markdown documentation,
and generated HTML and CSS. Excluding the Riddles validation CLI as well gives
the proposed 213-file shadow package. The managed Pages source is
`main` at `/`. The managed workflow cannot consume this package or use its
result as a pre-publication job dependency.

## Owner-reviewed settings for main

The repository had no active rules or classic branch protection when PR 4
started. After the checks have appeared on a representative PR, the owner
can approve a branch ruleset targeting only `main` with a required PR and
strict status checks (branch up to date before merge). Choose GitHub Actions
as the source of each check if offered:

| Check name | Workflow |
| --- | --- |
| Global regression suite | Global regression |
| Browser functional coverage | Global regression |
| Visual screenshots and comparison | Visual regression |
| Pages shadow artifact | Pages artifact validation |
| inventory | Site inventory |
| foundation | Growth foundation |

The PR base suite is diagnostic evidence, so a candidate that fixes an
existing failure can still pass. Path-filtered module jobs stay in place.
Because they do not run on every PR, use the always-running global suite as
the required runtime check. Preserve any owner-added requirements discovered
when the rule is activated. Keep direct pushes, force pushes, deletes and
routine bypasses disabled under the approved rule. For an independent
approval on visual reference updates, confirm who can review a PR whose
author uses the owner account. GitHub authors cannot approve their own PRs.
The current image hash record proves which bytes were reviewed. Repository
review permissions enforce who may approve a change to those bytes.

After owner-approved activation, verify on a disposable PR that a failing
check blocks merge, a stale PR needs an update, and an up-to-date passing PR
can be reviewed for merge. Repository protection changes are separate from
this shadow-build PR.

## Validation boundaries and cutover decision

- **Pre-merge** tests the current integrated candidate. The strict GitHub rule
  makes stale or failing candidates non-mergeable once enabled.
- **Pre-deployment** must validate and upload the exact archive consumed by
  Pages. This shadow workflow verifies its own archive. Current branch-source
  Pages continues using its generated build and deploy jobs. Enforcing the
  boundary requires owner approval to switch the Pages source to GitHub
  Actions and to decide which existing extra URLs should be retained. A
  repository-owned workflow can then reuse the same package and verifier,
  calling deploy only after validation. Limit Pages and OIDC write
  permissions to the deployment job.
- **Post-deployment** must use the successful deployment's revision and
  verified archive manifest. The existing manual Production integrity
  workflow checks a source-derived manifest. When a verified artifact
  becomes the publishing input, compare live responses against its manifest
  and run the existing browser and visual contracts after deploy.
- **Continuous monitoring** is separate. No schedule or alert is installed here.

## Incident handling

For persistent production failure, retain the UTC detection time, deployment
SHA and attempt, affected routes and files, expected and actual status/body
size/hash, browser errors and screenshots, and the most recent fully verified
revision. Compare the live bytes with the validated artifact when available.
If a matching artifact is healthy while live bytes are missing or corrupt,
check whether cache propagation or delivery explains the difference before
recommending a same-revision redeploy. If the failure reproduces from the
artifact, investigate the build or runtime change. Document evidence and the
proposed recovery action for the owner. Merge, deployment, reverts and
rollbacks stay owner-controlled.

## Validated publishing rehearsal and activation

The **Validated Pages publishing** workflow is manually dispatched. Dispatch
from main with Publish unchecked to build the exact archive and exercise HTTP,
desktop/mobile interaction and visual comparison against the current live
site. The rehearsal may report a diff if the current live revision differs
from main. The branch-source Pages settings need no change for this rehearsal.

Before the first publication, review the current extra published URLs against
the 213-file policy. With owner approval, select **GitHub Actions** as the
source under **Settings → Pages** and keep the current custom domain. Dispatch
**Validated Pages publishing** from main with Publish checked and enter the
full commit SHA. The workflow serializes publications and rechecks the current
main SHA before calling Pages. It consumes the verified archive from its own
build. Only the deployment job has Pages and OIDC write permissions.

After a successful publication, wait for the HTTP check to verify decoded
bodies against the archive manifest and for functional and visual checks to
pass. The HTTP gate retries with bounded delays. If HTTP verification fails,
stop at the evidence and diagnose the failing routes before relying on browser
results. A rehearsal and a production deployment both upload verification
evidence. Enabling the source switch and dispatching a live release are owner
decisions. Standard Pages changes are no longer published by a branch push
once the owner switches sources.

## Scheduled production monitoring

GitHub-hosted runners sample up to 24 production resources twice an hour,
including the homepage and shared dependencies. A daily run checks every
managed resource plus desktop/mobile interactions and approved visuals.
Checks use decoded bodies, bounded retries and request concurrency. The
workflow resolves the deployed SHA and still works with legacy branch Pages.
With workflow publishing enabled it retrieves the manifest from the Pages
deployment's release run. If that artifact has expired, it explicitly labels
the reconstructed static-file manifest from the trusted deployed revision.

A persistent scheduled failure opens a GitHub issue with its run and evidence.
Further failures reuse the open incident. A green comprehensive run closes
it and records the recovery SHA. Manual dispatches run diagnostics without
writing incidents. Everything runs on GitHub even if your computer is off.
Scheduled GitHub jobs are best effort. The lightweight estimate is roughly
1,440 jobs per 30 days on standard public-repository runners, plus about
30 daily runs. Hosting and browser dependencies introduce no paid services.
