import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from private_memory import Ledger, load_ledger, run_private

def event(id="event-1", action="accept", text="Synthetic preference"):
    return dict(id=id,date="2026-01-01",type="preference",action=action,scope="global",key="fixture",text=text)

def ledger(*events):
    return Ledger(dict(schema_version=1,events=list(events)))

class PrivateMemoryTests(unittest.TestCase):
    def test_history_and_scope(self):
        e = event("event-2","supersede","Updated fixture")
        self.assertEqual(ledger(event(),e).context("optimization")["advisory_preferences"][0]["text"], "Updated fixture")
        self.assertEqual(ledger(event(),event("event-2","retire")).context("optimization")["advisory_preferences"], [])
    def test_duplicate_and_invalid_transition(self):
        for events in [(event(),event()),(event(action="supersede"),),(event(),event("event-2"))]:
            with self.assertRaises(ValueError):
                ledger(*events)
    def test_decision_is_local(self):
        d = dict(id="decision-1",date="2026-01-01",type="decision",scope="localization",opportunity_id="fixture",outcome="rejected",reason="Synthetic")
        self.assertEqual(len(ledger(d).context("localization")["recent_decisions"]),1)
        self.assertEqual(ledger(d).context("optimization")["recent_decisions"],[])
    def test_public_checkout_denied(self):
        with patch.dict("os.environ",{"GITHUB_ACTIONS":"false"}):
            with self.assertRaises(PermissionError):
                load_ledger(Path.cwd()/"ledger.json",Path.cwd())
    def test_actions_denied(self):
        with patch.dict("os.environ",{"GITHUB_ACTIONS":"true"}):
            with self.assertRaises(PermissionError):
                load_ledger("/tmp/fixture.json",Path.cwd())
    @patch("private_memory.load_ledger")
    @patch("feedback.run_personalized")
    def test_integration_preserves_consent(self, run, load):
        run_private(Path.cwd(),"/tmp/fixture.json",object(),"2026-01-01")
        self.assertFalse(run.call_args.kwargs["allow_external"])
