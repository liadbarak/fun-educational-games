#!/usr/bin/env bash
set -euo pipefail

title="Production health incident"
issue="$(gh issue list --repo "$GITHUB_REPOSITORY" --state open --limit 100 \
  --json number,title,author --jq '[.[] | select(.title == "Production health incident" and (.author.login == "app/github-actions" or .author.login == "github-actions[bot]"))][0].number // empty')"
run_url="$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID"
if [[ "$HTTP_RESULT" == failure || "$BROWSER_RESULT" == failure ]]; then
  if [[ -n "$issue" ]]; then exit 0; fi
  evidence="$RUNNER_TEMP/incident-evidence"
  previous="$(gh run list --repo "$GITHUB_REPOSITORY" --workflow production-monitor.yml \
    --status success --limit 60 --json displayTitle,databaseId \
    --jq '[.[] | select(.displayTitle == "Production comprehensive health")][0].databaseId // empty')"
  previous_sha=""
  if [[ -n "$previous" ]] && gh run download "$previous" --repo "$GITHUB_REPOSITORY" \
    --name monitored-http-evidence --dir "$evidence/previous"; then
    previous_sha="$(jq -r .revision "$evidence/previous/http.json")"
  fi
  {
    echo "Detected at $(date -u +%Y-%m-%dT%H:%M:%SZ)."
    echo "Deployment revision: ${REVISION:-unresolved}"
    echo "Last comprehensive green revision: ${previous_sha:-unverified}"
    echo "HTTP: $HTTP_RESULT. Browser and visual: $BROWSER_RESULT."
    if gh run download "$GITHUB_RUN_ID" --repo "$GITHUB_REPOSITORY" \
      --name monitored-http-evidence --dir "$evidence/current" && [[ -f "$evidence/current/http.json" ]]; then
      echo
      jq -r '.deployment_id | "Deployment ID: \(.)"' "$evidence/current/http.json"
      jq -r '[.resources[] | select(.passed == false)][:12][] |
        "- \(.expected.url) — HTTP \(.attempts[-1].http_status // "unavailable"); \(.attempts[-1].errors | join(", "))"' "$evidence/current/http.json"
    fi
    echo
    echo "Review the [run and evidence]($run_url) for response hashes, browser logs and visual diffs."
    echo "Compare the deployed manifest with live responses before deciding on recovery."
  } > "$RUNNER_TEMP/incident.md"
  gh issue create --repo "$GITHUB_REPOSITORY" --title "$title" --body-file "$RUNNER_TEMP/incident.md"
elif [[ -n "$issue" && "$BROWSER_RESULT" == success ]]; then
  gh issue close "$issue" --repo "$GITHUB_REPOSITORY" \
    --comment "Full HTTP, browser and visual checks recovered for $REVISION. [Verification run]($run_url)"
fi
