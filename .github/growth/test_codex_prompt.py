import unittest
from pathlib import Path
from unittest.mock import patch

from codex_prompt import build_prompt
from guardian import review_batch, record_decision, DIMENSIONS
from test_growth import opportunity

class Store:
    def context(self, role):
        return {"advisory_preferences":[{"key":"fixture","scope":"global","text":"PRIVATE_PREF"}],
                "recent_decisions":[{"reason":"PRIVATE_HISTORY"}]}

def clear(*args):
    return {d:{"status":"clear","reason":"PRIVATE_SEMANTIC"} for d in DIMENSIONS}

class PromptTests(unittest.TestCase):
    def setUp(self):
        self.inventory={"commit_sha":"a"*40,"pages":[]}
        self.store=Store()
        self.item=opportunity("demo")
        self.review=review_batch({"commit_sha":"a"*40,"opportunities":[self.item]},self.inventory,self.store,clear)[0]
        self.decision=record_decision(self.review,"approved","PRIVATE_REASON",owner_confirmed=True,as_of="2026-01-01")
        self.scan=patch("codex_prompt.scan",return_value=self.inventory).start()
        self.git=patch("codex_prompt.git",side_effect=self.fake_git).start()
        self.addCleanup(patch.stopall)
    def fake_git(self, root, *args):
        if args[0]=="rev-parse": return b"a"*40+b"\n"
        return b""
    def generate(self, decisions=None):
        return build_prompt(Path.cwd(),self.review,[self.decision] if decisions is None else decisions,self.store)
    def test_deterministic_and_private_minimization(self):
        p=self.generate()
        self.assertEqual(p,self.generate())
        self.assertIn("AGENTS.md",p)
        self.assertIn("docs/testing-contract.md",p)
        self.assertIn("/new/",p)
        self.assertIn("Do not merge or deploy",p)
        self.assertNotIn("PRIVATE_",p)
    def test_missing_or_revoked_approval(self):
        with self.assertRaises(PermissionError): self.generate([])
        with self.assertRaises(PermissionError): self.generate([self.decision,{**self.decision,"outcome":"rejected"}])
    def test_stale_revision(self):
        self.scan.return_value={**self.inventory,"commit_sha":"b"*40}
        with self.assertRaises(PermissionError): self.generate()
    def test_changed_preferences(self):
        with patch.object(self.store,"context",return_value={"advisory_preferences":[]}):
            with self.assertRaises(PermissionError): self.generate()
    def test_dirty_checkout(self):
        self.git.side_effect=lambda *args:b" M fixture"
        with self.assertRaises(PermissionError): self.generate()
    def test_missing_context_doc(self):
        import subprocess
        def fail(root,*args):
            if args[0]=="cat-file": raise subprocess.CalledProcessError(1,args)
            return self.fake_git(root,*args)
        self.git.side_effect=fail
        with self.assertRaises(subprocess.CalledProcessError): self.generate()
