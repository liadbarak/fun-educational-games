import json
import unittest
from pathlib import Path
from unittest.mock import patch

from engine import AGENTS
from research import OpenAIResearch, public_context, live_agents, run_live
from test_growth import opportunity

URL = "https://example.invalid/research"


def reply(items, searched=True):
    return {"status": "completed", "output": [
        {"type": "web_search_call", "status": "completed",
         "action": {"type": "search" if searched else "open_page", "sources": [{"url": URL}]}},
        {"type": "message", "content": [{"type": "output_text",
          "text": json.dumps({"opportunities": items}), "annotations": []}]}]}


def idea():
    item = opportunity("new_games-demo")
    item["evidence"] = [{"source": URL, "claim": "Synthetic observation", "type": "observed"}]
    return item


class ResearchTests(unittest.TestCase):
    def test_valid_response_and_request_bounds(self):
        def transport(payload):
            self.assertEqual(payload["tools"], [{"type": "web_search"}])
            self.assertFalse(payload["store"])
            self.assertEqual(payload["max_tool_calls"], 6)
            self.assertEqual(payload["tool_choice"], "required")
            return reply([idea()])
        provider = OpenAIResearch("fake", "fixture", transport)
        self.assertEqual(provider.research("new_games", "{}", "2026-01-01"), [idea()])

    def test_unreturned_evidence_rejected(self):
        item = idea()
        item["evidence"][0]["source"] = "https://example.invalid/invented"
        provider = OpenAIResearch("fake", "fixture", lambda p: reply([item]))
        with self.assertRaises(ValueError):
            provider.research("new_games", "{}", "2026-01-01")

    def test_requires_actual_search(self):
        provider = OpenAIResearch("fake", "fixture", lambda p: reply([], False))
        with self.assertRaises(ValueError):
            provider.research("new_games", "{}", "2026-01-01")

    def test_batch_limit(self):
        provider = OpenAIResearch("fake", "fixture", lambda p: reply([idea()] * 4))
        with self.assertRaises(ValueError):
            provider.research("new_games", "{}", "2026-01-01")

    @patch("research.subprocess.check_output", return_value=b"Public instructions")
    def test_private_context_never_serialized(self, _git):
        data = {"inventory": {"commit_sha": "a" * 40, "pages": [
            {"route": "/", "title": "Public title", "private": "PRIVATE_ROW"}]},
            "sources": {"gsc": {"rows": ["PRIVATE_CSV"]}}, "secret": "PRIVATE_KEY"}
        encoded = public_context(data, Path("."))
        self.assertIn("Public instructions", encoded)
        self.assertNotIn("PRIVATE", encoded)

    def test_roles_registered_and_failures_visible(self):
        provider = OpenAIResearch("fake", "fixture", lambda p: reply([]))
        self.assertEqual(set(live_agents(Path("."), provider, "2026-01-01")), set(AGENTS))
        with patch("engine.scan", return_value={"commit_sha": "a" * 40, "pages": []}), patch("research.public_context", return_value="{}"):
            result = run_live(Path("."), provider, "2026-01-01")
        self.assertEqual(set(result["agent_status"].values()), {"completed"})
        self.assertEqual(result["recommendations"], [])
        self.assertTrue(result["requires_owner_approval"])


if __name__ == "__main__":
    unittest.main()
