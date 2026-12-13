"""Private local owner feedback ledger; no network or repository writes."""
import json
import os
import re
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

from engine import AGENTS

SCOPES = ("global", *AGENTS)
DECISIONS = ("approved", "rejected", "revise", "deferred")
KEY = re.compile(r"[a-z0-9][a-z0-9_-]{0,79}$")


def utcnow():
    return datetime.now(timezone.utc).isoformat()


def bounded(value, limit=2000):
    if not isinstance(value, str) or not value.strip() or len(value) > limit:
        raise ValueError("Invalid text field")
    return value.strip()


def identifier(value):
    if not isinstance(value, str) or not KEY.fullmatch(value):
        raise ValueError("Invalid identifier")
    return value


def validate_candidate(c):
    if not isinstance(c, dict) or set(c) != {"key", "scope", "text", "kind", "confidence", "evidence"}:
        raise ValueError("Invalid preference candidate schema")
    identifier(c["key"])
    if c["scope"] not in SCOPES or c["kind"] not in {"preference", "rule", "situational"} or c["confidence"] not in {"low", "medium", "high"}:
        raise ValueError("Invalid preference classification")
    bounded(c["text"], 500)
    bounded(c["evidence"], 1000)
    return c


class MemoryStore:
    def __init__(self, path, root):
        path = Path(path).expanduser().absolute()
        root = Path(root).resolve()
        # Require a dedicated private directory outside all Git worktrees.
        parent = path.parent
        if not parent.is_dir() or parent.is_symlink() or parent.resolve() != parent:
            raise ValueError("Use a real existing private directory")
        if path.resolve().is_relative_to(root) or any((p / ".git").exists() for p in (parent, *parent.parents)):
            raise ValueError("Private memory must be outside Git worktrees")
        if parent.stat().st_mode & 0o077:
            raise PermissionError("Private directory must have mode 0700")
        if hasattr(os, "getuid") and parent.stat().st_uid != os.getuid():
            raise PermissionError("Private directory must be owned by current user")
        if path.is_symlink() or (path.exists() and (not path.is_file() or path.stat().st_nlink != 1)):
            raise ValueError("Unsafe database path")
        fd = os.open(path, os.O_CREAT | os.O_RDWR | getattr(os, "O_NOFOLLOW", 0), 0o600)
        try:
            st = os.fstat(fd)
            if st.st_mode & 0o077 or (hasattr(os, "getuid") and st.st_uid != os.getuid()):
                raise PermissionError("Database must be private")
        finally:
            os.close(fd)
        self.db = sqlite3.connect(path)
        self.db.row_factory = sqlite3.Row
        self.db.execute("PRAGMA foreign_keys=ON")
        self.db.executescript("""
            CREATE TABLE IF NOT EXISTS feedback(
                id INTEGER PRIMARY KEY, created TEXT NOT NULL, text TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS candidates(
                id INTEGER PRIMARY KEY, feedback_id INTEGER NOT NULL REFERENCES feedback(id),
                created TEXT NOT NULL, payload TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS reviews(
                id INTEGER PRIMARY KEY, candidate_id INTEGER NOT NULL UNIQUE REFERENCES candidates(id),
                created TEXT NOT NULL, action TEXT NOT NULL, reason TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS decisions(
                id INTEGER PRIMARY KEY, created TEXT NOT NULL, opportunity_id TEXT NOT NULL,
                scope TEXT NOT NULL, outcome TEXT NOT NULL, reason TEXT NOT NULL);
        """)

    def close(self):
        self.db.close()

    def __enter__(self):
        return self

    def __exit__(self, *args):
        self.close()

    def capture(self, text, candidates):
        text = bounded(text, 12000)
        if not isinstance(candidates, list) or len(candidates) > 10:
            raise ValueError("Invalid candidate batch")
        for c in candidates:
            validate_candidate(c)
            if c["evidence"] not in text:
                raise ValueError("Evidence must be an exact excerpt of feedback")
        with self.db:
            fid = self.db.execute("INSERT INTO feedback(created,text) VALUES (?,?)", (utcnow(), text)).lastrowid
            ids = []
            for c in candidates:
                ids.append(self.db.execute("INSERT INTO candidates(feedback_id,created,payload) VALUES (?,?,?)",
                    (fid, utcnow(), json.dumps(c, ensure_ascii=False, sort_keys=True))).lastrowid)
        return ids

    def pending(self):
        rows = self.db.execute("SELECT c.id,c.payload FROM candidates c LEFT JOIN reviews r ON c.id=r.candidate_id WHERE r.id IS NULL ORDER BY c.id")
        return [{"id": r["id"], **json.loads(r["payload"])} for r in rows]

    def review(self, candidate_id, action, reason):
        if action not in {"accept", "reject", "supersede"}:
            raise ValueError("Invalid review action")
        reason = bounded(reason)
        with self.db:
            self.db.execute("BEGIN IMMEDIATE")
            row = self.db.execute("SELECT payload FROM candidates WHERE id=?", (candidate_id,)).fetchone()
            if row is None:
                raise ValueError("Unknown candidate")
            c = json.loads(row["payload"])
            if action != "reject" and c["kind"] != "preference":
                raise ValueError("Rules require separate repository approval; situational feedback belongs in decision history")
            previous = [x for x in self.active() if x["key"] == c["key"] and x["scope"] == c["scope"]]
            if action == "accept" and previous:
                raise ValueError("Existing preference: explicitly supersede or reject")
            if action == "supersede" and not previous:
                raise ValueError("No active preference to supersede")
            self.db.execute("INSERT INTO reviews(candidate_id,created,action,reason) VALUES (?,?,?,?)",
                            (candidate_id, utcnow(), action, reason))

    def active(self):
        rows = self.db.execute("SELECT c.id,c.payload,r.created FROM reviews r JOIN candidates c ON c.id=r.candidate_id WHERE r.action IN ('accept','supersede') ORDER BY r.id")
        active = {}
        for row in rows:
            c = json.loads(row["payload"])
            active[(c["scope"], c["key"])] = {**c, "id": row["id"], "updated": row["created"]}
        return [active[k] for k in sorted(active)]

    def decision(self, opportunity_id, scope, outcome, reason):
        identifier(opportunity_id)
        if scope not in SCOPES or outcome not in DECISIONS:
            raise ValueError("Invalid decision")
        with self.db:
            return self.db.execute("INSERT INTO decisions(created,opportunity_id,scope,outcome,reason) VALUES (?,?,?,?,?)",
                (utcnow(), opportunity_id, scope, outcome, bounded(reason))).lastrowid

    def history(self):
        return {table: [dict(r) for r in self.db.execute("SELECT * FROM " + table + " ORDER BY id")]
                for table in ("feedback", "candidates", "reviews", "decisions")}

    def context(self, role):
        if role not in AGENTS:
            raise ValueError("Unknown role")
        prefs = [{"key": c["key"], "scope": c["scope"], "text": c["text"]}
                 for c in self.active() if c["scope"] in ("global", role)]
        decisions = [dict(r) for r in self.db.execute(
            "SELECT opportunity_id,scope,outcome,reason,created FROM decisions WHERE scope IN (?,?) ORDER BY id DESC LIMIT 20",
            ("global", role))]
        return {"advisory_preferences": prefs, "recent_decisions": decisions,
                "precedence": "Repository rules and current explicit owner instructions prevail. Past decisions are contextual, not general rules."}
