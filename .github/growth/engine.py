"""Read-only growth planning foundation. Agents are injected callables, not live LLMs."""
import json
import math
import sys
from pathlib import Path

from sources import load_gsc, load_ga4

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "inventory"))
from scan import scan

AGENTS = ("new_games", "optimization", "localization", "content_expansion")
WEIGHTS = {"traffic": 30, "demand_vs_competition": 20, "indexability": 15,
           "monetization": 15, "low_effort": 10, "long_term_value": 10}
CONTEXT = ("AGENTS.md", "docs/architecture.md", "docs/development-contract.md",
           "docs/testing-contract.md")
CONFIG = {"max_recommendations": 3, "weights": WEIGHTS}
CONFIDENCE = {"low", "medium", "high"}


def validate_opportunity(item, agent):
    if not isinstance(item, dict):
        raise ValueError("Expected opportunity object")
    for key in ("id", "title", "rationale", "scope", "success_metric"):
        if not isinstance(item.get(key), str) or not item[key].strip():
            raise ValueError("Missing opportunity field: " + key)
    if item.get("agent") != agent or agent not in AGENTS:
        raise ValueError("Invalid agent")
    if item.get("confidence") not in CONFIDENCE:
        raise ValueError("Invalid confidence")
    evidence = item.get("evidence")
    if not isinstance(evidence, list) or not evidence:
        raise ValueError("Evidence required")
    for entry in evidence:
        if not isinstance(entry, dict) or entry.get("type") not in {"observed", "estimate"} or not all(isinstance(entry.get(k), str) and entry[k].strip() for k in ("source", "claim")):
            raise ValueError("Invalid evidence")
    ratings = item.get("ratings")
    if not isinstance(ratings, dict) or set(ratings) != set(WEIGHTS):
        raise ValueError("Invalid scoring dimensions")
    for rating in ratings.values():
        if rating is not None and (type(rating) not in (int, float) or not math.isfinite(rating) or not 0 <= rating <= 5):
            raise ValueError("Invalid rating")
    for key in ("target_routes", "proposed_routes", "risks"):
        if not isinstance(item.get(key), list) or not all(isinstance(v, str) and v.strip() for v in item[key]):
            raise ValueError("Invalid list: " + key)
    if not item["target_routes"] and not item["proposed_routes"]:
        raise ValueError("Opportunity must identify routes")
    if any(not r.startswith("/") or r.startswith("//") or "?" in r or "#" in r for r in item["target_routes"] + item["proposed_routes"]):
        raise ValueError("Invalid route")
    if item.get("policy_risk") not in {"clear", "unknown", "blocked"}:
        raise ValueError("Invalid policy risk")
    return item


def score(ratings):
    # Unknown dimensions remain unknown; never inflate scores by renormalizing.
    known = sum(w for k, w in WEIGHTS.items() if ratings[k] is not None)
    lower = sum(w * ratings[k] / 5 for k, w in WEIGHTS.items() if ratings[k] is not None)
    return {"score_lower_bound": round(lower, 2), "score_upper_bound": round(lower + 100 - known, 2),
            "evidence_coverage": known, "complete": known == 100}


def guard(item, inventory):
    existing = {p["route"]: p for p in inventory["pages"]}
    reasons = []
    if set(item["proposed_routes"]) & set(existing):
        reasons.append("proposed_route_already_exists")
    if set(item["target_routes"]) - set(existing):
        reasons.append("target_route_missing")
    if item["policy_risk"] != "clear":
        reasons.append("policy_review_required")
    docs = set(CONTEXT)
    for route in item["target_routes"]:
        if route in existing:
            docs.update(existing[route].get("module_documentation", []))
    return {"status": "needs_review" if reasons else "precheck_passed",
            "reasons": reasons, "context_paths": sorted(docs),
            "required_review": ["Inspect current code and related module guidance",
                                "Assess shared consumers, compatibility, SEO and privacy",
                                "Run existing global regression and relevant browser checks",
                                "Obtain explicit owner approval before implementation"]}


def run(root, agents=None, gsc_files=None, ga4_provider=None, revision="HEAD"):
    inventory = scan(root, revision)
    sources = {"gsc": load_gsc(gsc_files), "ga4": load_ga4(ga4_provider)}
    context = {"inventory": inventory, "sources": sources,
               "objective": "Sustainable organic traffic and monetization potential",
               "context_paths": list(CONTEXT)}
    candidates = []
    status = {}
    seen = set()
    agents = agents or {}
    for name in AGENTS:
        if name not in agents:
            status[name] = "not_configured"
            continue
        try:
            # JSON round-trip isolates each agent's input and enforces serializable output.
            output = agents[name](json.loads(json.dumps(context)))
            if not isinstance(output, list):
                raise ValueError("Expected list")
            batch = []
            batch_ids = set()
            for item in output:
                validate_opportunity(item, name)
                if item["id"] in seen or item["id"] in batch_ids:
                    raise ValueError("Duplicate opportunity ID")
                batch_ids.add(item["id"])
                batch.append({**item, "scoring": score(item["ratings"]),
                              "technical_precheck": guard(item, inventory),
                              "approval": "pending"})
            candidates.extend(batch)
            seen.update(batch_ids)
            status[name] = "completed"
        except Exception:
            status[name] = "failed"
    ranked = sorted(candidates, key=lambda c: (-c["scoring"]["score_lower_bound"],
                    -c["scoring"]["evidence_coverage"], c["id"]))
    eligible = [c for c in ranked if c["technical_precheck"]["status"] == "precheck_passed"]
    return {"schema_version": 1, "commit_sha": inventory["commit_sha"],
            "mode": "read_only_foundation", "source_status": {k: v["status"] for k, v in sources.items()},
            "agent_status": status, "opportunities": ranked,
            "recommendations": eligible[:CONFIG["max_recommendations"]],
            "requires_owner_approval": True,
            "limitations": ["Scores are weighted agent judgments, not predicted traffic or revenue.",
                            "No live research agent, semantic deduplication, or coding integration is configured.",
                            "Technical precheck is not a full technical or policy review."]}
