import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from sources import read_gsc, load_gsc, load_ga4
from engine import run, score, WEIGHTS


class SourceTests(unittest.TestCase):
    def test_hebrew_and_empty(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "data.csv"
            path.write_text("הדפים המובילים,קליקים,הופעות,שיעור קליקים,מקום\nhttps://example.invalid/demo/,2,20,10%,4.5\n", encoding="utf-8-sig")
            table = read_gsc(path, "pages")
            self.assertEqual(table["rows"][0]["ctr"], .1)
            self.assertEqual(table["rows"][0]["clicks"], 2)
            path.write_text("תצוגת חיפוש,קליקים,הופעות,שיעור קליקים,מקום\n", encoding="utf-8")
            self.assertEqual(read_gsc(path, "appearance")["rows"], [])

    def test_hour_and_indexing_nulls(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "chart.csv"
            path.write_text("שעה (UTC+02:00),קליקים,הופעות,שיעור קליקים,מקום\n2020-01-01T12:00:00,0,2,0%,5\n", encoding="utf-8")
            self.assertEqual(read_gsc(path, "performance")["rows"][0]["hour"], "2020-01-01T12:00:00")
            path.write_text("תאריך,לא נוספו לאינדקס,נוספו לאינדקס,הופעות\n2020-01-01,,,0\n", encoding="utf-8")
            self.assertIsNone(read_gsc(path, "indexing")["rows"][0]["indexed"])

    def test_optional_and_invalid(self):
        self.assertEqual(load_gsc(None)["status"], "unavailable")
        self.assertEqual(load_ga4()["status"], "unavailable")
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "valid.csv"
            path.write_text("Top queries,Clicks,Impressions,CTR,Position\ndemo,1,10,10%,2\n")
            data = load_gsc({"queries": path, "pages": Path(tmp) / "missing.csv"})
            self.assertEqual(data["status"], "partial")
            self.assertEqual(data["tables"]["pages"]["status"], "invalid")


def opportunity(id="demo", route="/new/"):
    return {"id": id, "agent": "new_games", "title": "Synthetic game", "rationale": "Fixture",
            "scope": "New isolated page", "success_metric": "Organic clicks",
            "confidence": "low", "evidence": [{"source": "synthetic fixture", "claim": "Example", "type": "estimate"}],
            "ratings": dict.fromkeys(WEIGHTS, 3), "target_routes": [], "proposed_routes": [route],
            "risks": [], "policy_risk": "clear"}


class EngineTests(unittest.TestCase):
    def test_unknown_scores_not_inflated(self):
        ratings = dict.fromkeys(WEIGHTS)
        ratings["traffic"] = 5
        self.assertEqual(score(ratings), {"score_lower_bound": 30.0, "score_upper_bound": 100.0,
                                         "evidence_coverage": 30, "complete": False})

    @patch("engine.scan", return_value={"commit_sha": "a" * 40, "pages": [{"route": "/existing/"}]})
    def test_orchestration_and_guard(self, _scan):
        def fail(context):
            raise RuntimeError("fixture")
        result = run(Path("."), {"new_games": lambda c: [opportunity(), opportunity("duplicate", "/existing/")],
                                 "optimization": fail})
        self.assertEqual(result["source_status"]["gsc"], "unavailable")
        self.assertEqual(result["agent_status"]["optimization"], "failed")
        self.assertEqual(result["agent_status"]["localization"], "not_configured")
        self.assertEqual([x["id"] for x in result["recommendations"]], ["demo"])
        self.assertEqual(result["recommendations"][0]["approval"], "pending")
        self.assertTrue(result["requires_owner_approval"])

    @patch("engine.scan", return_value={"commit_sha": "a" * 40, "pages": []})
    def test_invalid_batch_rejected(self, _scan):
        result = run(Path("."), {"new_games": lambda c: [opportunity(), opportunity()]})
        self.assertEqual(result["agent_status"]["new_games"], "failed")
        self.assertEqual(result["opportunities"], [])

    @patch("engine.scan", return_value={"commit_sha": "a" * 40, "pages": []})
    def test_no_agents_no_invented_opportunities(self, _scan):
        self.assertEqual(run(Path("."))["recommendations"], [])


if __name__ == "__main__":
    unittest.main()
