"""Read-only adapter for an explicitly supplied private JSON ledger."""
import json
import os
from pathlib import Path
from datetime import date
from owner_memory import SCOPES, DECISIONS, identifier, bounded
from engine import AGENTS

def load_ledger(path, public_root):
    if os.environ.get("GITHUB_ACTIONS") == "true":
        raise PermissionError("Private ledger loading is disabled in Actions")
    path = Path(path).expanduser().resolve()
    if path.is_relative_to(Path(public_root).resolve()):
        raise PermissionError("Ledger must be outside public checkout")
    if path.stat().st_size > 2_000_000:
        raise ValueError("Ledger too large")
    return Ledger(json.loads(path.read_text(encoding="utf-8")))

class Ledger:
    def __init__(self, data):
        if not isinstance(data, dict) or set(data) != {"schema_version", "events"} or data["schema_version"] != 1 or not isinstance(data["events"], list):
            raise ValueError("Invalid ledger")
        self.preferences = {}
        self.decisions = []
        seen = set()
        for e in data["events"]:
            identifier(e["id"])
            if e["id"] in seen:
                raise ValueError("Duplicate event")
            seen.add(e["id"])
            date.fromisoformat(e["date"])
            if e["scope"] not in SCOPES:
                raise ValueError("Invalid scope")
            if e["type"] == "preference":
                if set(e) != {"id","date","type","action","scope","key","text"}:
                    raise ValueError("Invalid preference fields")
                key = (e["scope"], identifier(e["key"]))
                bounded(e["text"], 500)
                if e["action"] == "accept" and key not in self.preferences:
                    self.preferences[key] = dict(e)
                elif e["action"] == "supersede" and key in self.preferences:
                    self.preferences[key] = dict(e)
                elif e["action"] == "retire" and key in self.preferences:
                    del self.preferences[key]
                else:
                    raise ValueError("Invalid preference transition")
            elif e["type"] == "decision":
                if set(e) != {"id","date","type","scope","opportunity_id","outcome","reason"} or e["outcome"] not in DECISIONS:
                    raise ValueError("Invalid decision")
                identifier(e["opportunity_id"])
                bounded(e["reason"])
                self.decisions.append(dict(e))
            else:
                raise ValueError("Unknown event type")

    def context(self, role):
        if role not in AGENTS:
            raise ValueError("Unknown role")
        return {"advisory_preferences": [
            {k:e[k] for k in ("key","scope","text")}
            for _,e in sorted(self.preferences.items()) if e["scope"] in ("global",role)],
            "recent_decisions": [dict(e) for e in reversed(self.decisions) if e["scope"] in ("global",role)][:20],
            "precedence": "Repository rules and current explicit owner instructions prevail."}

def run_private(root, ledger_path, provider, as_of, *, allow_external=False):
    from feedback import run_personalized
    return run_personalized(root, provider, load_ledger(ledger_path, root), as_of,
                            allow_external=allow_external)
