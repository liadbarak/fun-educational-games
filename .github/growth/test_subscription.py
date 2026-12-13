import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from subscription import prepare, import_research, semantic_requests, finalize, decide, handoff, save_private
from guardian import DIMENSIONS
from private_memory import Ledger
from test_growth import opportunity

class SubscriptionTests(unittest.TestCase):
    def setUp(self):
        self.inventory = {"commit_sha":"a"*40,"pages":[]}
        self.store = Ledger({"schema_version":1,"events":[]})
        self.root = Path.cwd()
        for target in ("subscription.scan","engine.scan","codex_prompt.scan"):
            patch(target,return_value=self.inventory).start()
        patch("codex_prompt.git",side_effect=lambda root,*a: b"a"*40+b"\n" if a[0]=="rev-parse" else b"").start()
        self.addCleanup(patch.stopall)
    def flow(self):
        prepared = prepare(self.root,self.store)
        report = import_research(self.root,self.store,prepared,{"new_games":[opportunity()]})
        requests = semantic_requests(report,self.inventory,self.store)
        findings = {"demo":{"fingerprint":requests["demo"]["fingerprint"],
                    "findings":{d:{"status":"clear","reason":"Synthetic"} for d in DIMENSIONS}}}
        return report, findings
    def test_end_to_end_without_api(self):
        report, findings = self.flow()
        self.assertEqual(report["source_status"]["gsc"],"unavailable")
        self.assertEqual(report["agent_status"]["localization"],"not_configured")
        bundle = finalize(self.root,self.store,report,findings)
        fp = bundle["recommendations"][0]["fingerprint"]
        with self.assertRaises(PermissionError): handoff(self.root,self.store,bundle,fp,[])
        record = decide(bundle,fp,"approved","Fixture",owner_confirmed=True,as_of="2026-01-01",event_id="event-1")
        self.assertEqual(record["feedback"]["type"],"decision")
        self.assertIn("AGENTS.md",handoff(self.root,self.store,bundle,fp,[record["decision"]]))
    def test_stale_or_missing_review(self):
        report, findings = self.flow()
        findings["demo"]["fingerprint"] = "stale"
        for results in (findings,{}):
            bundle = finalize(self.root,self.store,report,results)
            self.assertEqual(bundle["recommendations"],[])
    def test_changed_context(self):
        prepared = prepare(self.root,self.store)
        self.inventory["commit_sha"]="b"*40
        with self.assertRaises(ValueError):
            import_research(self.root,self.store,prepared,{})
    def test_private_output(self):
        with tempfile.TemporaryDirectory() as tmp:
            with patch.dict("os.environ",{"GITHUB_ACTIONS":"false"}):
                save_private(self.root,tmp,"fixture.json",{"fixture":True})
                self.assertEqual((Path(tmp)/"fixture.json").stat().st_mode & 0o777,0o600)
                with self.assertRaises(FileExistsError): save_private(self.root,tmp,"fixture.json",{})
                with self.assertRaises(PermissionError): save_private(self.root,self.root,"fixture.json",{})
    def test_actions_output_blocked(self):
        with patch.dict("os.environ",{"GITHUB_ACTIONS":"true"}):
            with self.assertRaises(PermissionError): save_private(self.root,"/tmp","fixture.json",{})
