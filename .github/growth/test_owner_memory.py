import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from owner_memory import MemoryStore
from feedback import extract_feedback, personalized_agents
from research import OpenAIResearch


def candidate(text="Prefer synthetic examples", **kwargs):
    return {"key": "fixture-style", "scope": "global", "kind": "preference",
            "confidence": "high", "text": text, "evidence": text, **kwargs}


class MemoryTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        path = Path(self.tmp.name)
        self.store = MemoryStore(path / "memory.db", Path.cwd())
        self.addCleanup(self.store.close)

    def test_pending_review_and_supersession(self):
        c = candidate()
        first, = self.store.capture(c["text"], [c])
        self.assertEqual(self.store.active(), [])
        self.store.review(first, "accept", "Fixture approval")
        second_c = candidate("Prefer alternate synthetic examples")
        second, = self.store.capture(second_c["text"], [second_c])
        with self.assertRaises(ValueError):
            self.store.review(second, "accept", "Duplicate key")
        self.store.review(second, "supersede", "Changed preference")
        self.assertEqual(self.store.active()[0]["text"], second_c["text"])
        self.assertEqual(len(self.store.history()["reviews"]), 2)

    def test_rules_and_one_off_never_activate(self):
        for kind in ("rule", "situational"):
            c = candidate(kind=kind)
            cid, = self.store.capture(c["text"], [c])
            with self.assertRaises(ValueError):
                self.store.review(cid, "accept", "Fixture")
            self.store.review(cid, "reject", "Not a preference")
        self.assertEqual(self.store.active(), [])

    def test_unverifiable_evidence_atomic(self):
        with self.assertRaises(ValueError):
            self.store.capture("Different text", [candidate()])
        self.assertEqual(self.store.history()["feedback"], [])

    def test_scope_and_decisions(self):
        c = candidate(scope="localization")
        cid, = self.store.capture(c["text"], [c])
        self.store.review(cid, "accept", "Fixture")
        self.store.decision("demo-1", "localization", "rejected", "One-time reason")
        self.assertEqual(self.store.context("optimization")["advisory_preferences"], [])
        self.assertEqual(len(self.store.context("localization")["recent_decisions"]), 1)
        self.assertEqual(self.store.context("optimization")["recent_decisions"], [])

    def test_reject_checkout_and_open_directory(self):
        with self.assertRaises(ValueError):
            MemoryStore(Path.cwd() / "memory.db", Path.cwd())
        with tempfile.TemporaryDirectory() as tmp:
            os.chmod(tmp, 0o755)
            with self.assertRaises(PermissionError):
                MemoryStore(Path(tmp) / "memory.db", Path.cwd())

    def test_external_opt_in_and_extraction(self):
        c = candidate()
        def transport(payload):
            self.assertNotIn("tools", payload)
            self.assertFalse(payload["store"])
            return {"status": "completed", "output": [{"type": "message", "content": [
                {"type": "output_text", "text": json.dumps({"candidates": [c]})}]}]}
        provider = OpenAIResearch("fake", "fixture", transport)
        with self.assertRaises(PermissionError):
            extract_feedback(c["text"], provider)
        self.assertEqual(extract_feedback(c["text"], provider, allow_external=True), [c])

    @patch("feedback.public_context", return_value='{"pages":[]}')
    def test_context_minimization(self, _public):
        c = candidate()
        cid, = self.store.capture(c["text"] + " PRIVATE_RAW", [c])
        self.store.review(cid, "accept", "PRIVATE_REVIEW")
        self.store.decision("demo-1", "global", "rejected", "PRIVATE_DECISION")
        class Provider:
            def research(self, role, data, date):
                assert c["text"] in data
                assert "PRIVATE" not in data
                return []
        with self.assertRaises(PermissionError):
            personalized_agents(Path.cwd(), Provider(), self.store, "2026-01-01")
        agents = personalized_agents(Path.cwd(), Provider(), self.store, "2026-01-01", allow_external=True)
        self.assertEqual(agents["optimization"]({}), [])
