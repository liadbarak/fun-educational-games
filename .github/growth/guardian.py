"""Read-only technical review and version-bound approval gate."""
import hashlib
import json
import re
from datetime import date
from pathlib import PurePosixPath

from engine import AGENTS, CONTEXT, guard, validate_opportunity
from owner_memory import bounded, identifier

DIMENSIONS = ("semantic_duplicates", "reuse", "impact", "seo_privacy_security", "preferences")
OUTCOMES = ("approved", "rejected", "revise", "deferred")


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, ensure_ascii=False,
                                    separators=(",", ":"), allow_nan=False).encode()).hexdigest()



def quality_context(item, inventory):
    """Describe route coverage from the same revision used for review."""
    targets = set(item["target_routes"])
    families = {p.get("family", p["route"]) for p in inventory["pages"]
                if p["route"] in targets}
    affected = [p for p in inventory["pages"]
                if p["route"] in targets or p.get("family", p["route"]) in families]
    return {
        "affected_routes": sorted(targets | {p["route"] for p in affected}),
        "affected_dependencies": sorted({dependency for p in affected
                                         for dependency in p.get("asset_dependencies", p.get("local_assets", []))}),
        "new_routes_require_contracts": sorted(set(item["proposed_routes"])),
    }


def review_batch(report, inventory, store, reviewer=None):
    if report["commit_sha"] != inventory["commit_sha"]:
        raise ValueError("Stale research report")
    items = report["opportunities"]
    ids = [identifier(i["id"]) for i in items]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate IDs")
    result = []
    for item in items:
        validate_opportunity(item, item["agent"])
        precheck = guard(item, inventory)
        blockers = list(precheck["reasons"])
        proposed = set(item["proposed_routes"])
        for route in item["target_routes"] + item["proposed_routes"]:
            if ".." in PurePosixPath(route).parts or "\\" in route or "%" in route:
                blockers.append("ambiguous_route")
        if any(proposed & set(other["proposed_routes"]) for other in items if other["id"] != item["id"]):
            blockers.append("overlapping_proposals")
        context = store.context(item["agent"])
        preferences = context["advisory_preferences"]
        semantic = None
        if reviewer is not None and not blockers:
            try:
                semantic = reviewer(item, inventory, preferences,
                                    [x for x in items if x["id"] != item["id"]])
                if set(semantic) != set(DIMENSIONS):
                    raise ValueError("Incomplete semantic review")
                for v in semantic.values():
                    if set(v) != {"status", "reason"} or v["status"] not in ("clear","concern","unknown"):
                        raise ValueError("Invalid semantic finding")
                    bounded(v["reason"], 3000)
                if any(v["status"] != "clear" for v in semantic.values()):
                    blockers.append("semantic_review_required")
            except Exception:
                semantic = None
                blockers.append("semantic_review_failed")
        elif not blockers:
            blockers.append("semantic_review_missing")
        packet = {"schema_version": 1, "commit_sha": inventory["commit_sha"],
                  "opportunity": item, "precheck": precheck, "semantic": semantic,
                  "quality_context": quality_context(item, inventory),
                  "preference_digest": digest(preferences),
                  "blockers": sorted(set(blockers)), "status": "blocked" if blockers else "awaiting_owner"}
        result.append({"packet": packet, "fingerprint": digest(packet)})
    return result


def record_decision(review, outcome, reason, *, owner_confirmed=False, as_of):
    """Return a private record; caller must persist it after authenticating the owner."""
    if not owner_confirmed:
        raise PermissionError("Explicit owner confirmation required")
    packet = review["packet"]
    if digest(packet) != review["fingerprint"]:
        raise ValueError("Review changed")
    if outcome not in OUTCOMES:
        raise ValueError("Invalid outcome")
    if outcome == "approved" and (packet["status"] != "awaiting_owner" or packet["blockers"]):
        raise ValueError("Blocked review cannot be approved")
    date.fromisoformat(as_of)
    return {"schema_version": 1, "fingerprint": review["fingerprint"],
            "commit_sha": packet["commit_sha"], "opportunity_id": packet["opportunity"]["id"],
            "scope": packet["opportunity"]["agent"], "outcome": outcome,
            "reason": bounded(reason), "date": as_of}


def require_approval(review, decisions, current_commit, current_preferences):
    """Fail closed; caller supplies trusted private records in chronological order."""
    packet = review["packet"]
    fingerprint = digest(packet)
    if fingerprint != review["fingerprint"] or packet["commit_sha"] != current_commit:
        raise PermissionError("Review stale or changed")
    if digest(current_preferences) != packet["preference_digest"]:
        raise PermissionError("Preferences changed")
    if packet["status"] != "awaiting_owner" or packet["blockers"]:
        raise PermissionError("Technical review incomplete")
    relevant = [d for d in decisions if d["opportunity_id"] == packet["opportunity"]["id"]]
    if not relevant:
        raise PermissionError("No owner decision")
    latest = relevant[-1]
    if latest["outcome"] != "approved" or latest["fingerprint"] != fingerprint or latest["commit_sha"] != current_commit:
        raise PermissionError("No current approval")
    return packet["opportunity"]


def feedback_event(decision, event_id):
    """Compatible with the private ledger; not an implementation authorization."""
    return {"id": identifier(event_id), "date": decision["date"], "type": "decision",
            "scope": decision["scope"], "opportunity_id": decision["opportunity_id"],
            "outcome": decision["outcome"], "reason": decision["reason"]}
