"""Offline orchestration for research performed by the executing agent (any coding agent or chat assistant)."""
import json
import os
from pathlib import Path

from engine import AGENTS, run, CONFIG
from guardian import digest, review_batch, record_decision, feedback_event
from codex_prompt import build_prompt
from private_memory import Ledger
from scan import scan


def prepare(root, store, *, gsc_files=None):
    """No model calls; the caller researches from the public inventory and reviewed context."""
    inventory = scan(root, "HEAD")
    baseline = run(root, gsc_files=gsc_files, revision=inventory["commit_sha"])
    return {"commit_sha": inventory["commit_sha"], "inventory": inventory,
            "source_status": baseline["source_status"],
            "roles": list(AGENTS),
            "preference_digests": {r: digest(store.context(r)["advisory_preferences"]) for r in AGENTS}}


def import_research(root, store, prepared, batches, *, gsc_files=None):
    """Accept JSON outputs, never call a model or arbitrary supplied callable."""
    current = prepare(root, store, gsc_files=gsc_files)
    if digest(current) != digest(prepared):
        raise ValueError("Research context changed; prepare again")
    if not isinstance(batches, dict) or set(batches) - set(AGENTS):
        raise ValueError("Unknown research role")
    agents = {}
    for role, batch in batches.items():
        if not isinstance(batch, list) or len(batch) > 3:
            raise ValueError("Expected at most three opportunities per role")
        snapshot = json.dumps(batch, allow_nan=False)
        agents[role] = lambda context, data=snapshot: json.loads(data)
    report = run(root, agents=agents, gsc_files=gsc_files, revision=current["commit_sha"])
    report["mode"] = "subscription_import"
    report["limitations"] = ["Research imported from a separate session; citations and claims require review.",
                             "Scores are estimates, not predicted traffic or revenue.",
                             "Missing roles and analytics remain unavailable; no paid fallback."]
    return report


def semantic_requests(report, inventory, store):
    if report["commit_sha"] != inventory["commit_sha"]:
        raise ValueError("Stale report")
    requests = {}
    for item in report["opportunities"]:
        request = {"item": item, "inventory_digest": digest(inventory),
                   "preferences": store.context(item["agent"])["advisory_preferences"],
                   "peers": [x for x in report["opportunities"] if x["id"] != item["id"]]}
        requests[item["id"]] = {"input": request, "fingerprint": digest(request)}
    return requests


def finalize(root, store, report, findings):
    inventory = scan(root, "HEAD")
    requests = semantic_requests(report, inventory, store)
    if not isinstance(findings, dict) or set(findings) - set(requests):
        raise ValueError("Unknown review ID")
    def reviewer(item, inv, prefs, peers):
        expected = digest({"item": item, "inventory_digest": digest(inv),
                           "preferences": prefs, "peers": peers})
        entry = findings.get(item["id"], {})
        if entry.get("fingerprint") != expected:
            raise ValueError("Missing or stale semantic result")
        return entry["findings"]
    reviews = review_batch(report, inventory, store, reviewer)
    eligible = [r for r in reviews if r["packet"]["status"] == "awaiting_owner"]
    return {"schema_version": 1, "commit_sha": inventory["commit_sha"],
            "mode": "subscription_import", "report": report, "reviews": reviews,
            "recommendations": eligible[:CONFIG["max_recommendations"]],
            "requires_owner_approval": True}


def decide(bundle, fingerprint, outcome, reason, *, owner_confirmed=False, as_of, event_id):
    matches = [r for r in bundle["reviews"] if r["fingerprint"] == fingerprint]
    if len(matches) != 1:
        raise ValueError("Unknown review")
    decision = record_decision(matches[0], outcome, reason,
                               owner_confirmed=owner_confirmed, as_of=as_of)
    return {"decision": decision, "feedback": feedback_event(decision, event_id)}


def handoff(root, store, bundle, fingerprint, decisions):
    matches = [r for r in bundle["reviews"] if r["fingerprint"] == fingerprint]
    if len(matches) != 1:
        raise ValueError("Unknown review")
    return build_prompt(root, matches[0], decisions, store)


def save_private(root, directory, name, value):
    """Exclusive private output; never write to public checkout or Actions."""
    if os.environ.get("GITHUB_ACTIONS") == "true":
        raise PermissionError("No private output in Actions")
    directory = Path(directory).resolve()
    if directory.is_relative_to(Path(root).resolve()) or not directory.is_dir():
        raise PermissionError("Use separate private directory")
    if directory.stat().st_mode & 0o077:
        raise PermissionError("Private directory must have mode 0700")
    if not name.endswith(".json") or Path(name).name != name:
        raise ValueError("Invalid output filename")
    data = json.dumps(value, ensure_ascii=False, sort_keys=True, indent=2, allow_nan=False) + "\n"
    fd = os.open(directory / name, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        f.write(data)
