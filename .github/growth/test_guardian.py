import unittest

from copy import deepcopy
from guardian import review_batch, record_decision, require_approval, feedback_event, quality_context, DIMENSIONS
from test_growth import opportunity
from semantic_guardian import semantic_reviewer

class Store:
    def context(self, role):
        return {"advisory_preferences": [{"key":"fixture","scope":"global","text":"Synthetic"}]}

def clear(*args):
    return {d:{"status":"clear","reason":"Synthetic review"} for d in DIMENSIONS}

class GuardianTests(unittest.TestCase):
    def setUp(self):
        self.inventory = {"commit_sha":"a"*40,"pages":[{"route":"/existing/"}]}
        self.item = opportunity("demo")
        self.report = {"commit_sha":"a"*40,"opportunities":[self.item]}
        self.store = Store()
    def review(self, reviewer=clear):
        return review_batch(self.report,self.inventory,self.store,reviewer)[0]
    def decision(self,r,outcome="approved"):
        return record_decision(r,outcome,"Fixture approval",owner_confirmed=True,as_of="2026-01-01")
    def gate(self,r,ds,commit="a"*40,prefs=None):
        return require_approval(r,ds,commit,self.store.context("new_games")["advisory_preferences"] if prefs is None else prefs)
    def test_approval_required_and_bound(self):
        r=self.review()
        with self.assertRaises(PermissionError): self.gate(r,[])
        d=self.decision(r)
        self.assertEqual(self.gate(r,[d]),self.item)
        with self.assertRaises(PermissionError): self.gate(r,[d],commit="b"*40)
        with self.assertRaises(PermissionError): self.gate(r,[d],prefs=[])
        modified=deepcopy(r)
        modified["packet"]["opportunity"]["title"]="Changed"
        with self.assertRaises(PermissionError): self.gate(modified,[d])
        with self.assertRaises(PermissionError): self.gate(r,[d,self.decision(r,"revise")])
    def test_blocked_without_semantic(self):
        r=self.review(None)
        with self.assertRaises(ValueError): self.decision(r)
    def test_existing_route_and_overlap(self):
        self.item["proposed_routes"]=["/existing/"]
        self.assertIn("proposed_route_already_exists",self.review()["packet"]["blockers"])
        self.item["proposed_routes"]=["/new/"]
        self.report["opportunities"].append(opportunity("other","/new/"))
        self.assertIn("overlapping_proposals",self.review()["packet"]["blockers"])
    def test_semantic_unknown_and_error(self):
        def unknown(*args):
            data=clear()
            data["reuse"]["status"]="unknown"
            return data
        self.assertIn("semantic_review_required",self.review(unknown)["packet"]["blockers"])
        self.assertIn("semantic_review_failed",self.review(lambda *args: {})["packet"]["blockers"])
    def test_explicit_confirmation_and_feedback(self):
        r=self.review()
        with self.assertRaises(PermissionError):
            record_decision(r,"approved","Fixture",as_of="2026-01-01")
        self.assertEqual(feedback_event(self.decision(r),"event-1")["type"],"decision")
    def test_stale_report(self):
        self.report["commit_sha"]="b"*40
        with self.assertRaises(ValueError): self.review()
    def test_external_opt_in(self):
        with self.assertRaises(PermissionError): semantic_reviewer(None,None)

class QualityContextTests(unittest.TestCase):
    def test_includes_locale_siblings_observed_assets_and_proposed_routes(self):
        item = {"target_routes": ["/coin/"], "proposed_routes": ["/new/"]}
        inventory = {"pages": [
            {"route": "/coin/", "family": "/coin/", "asset_dependencies": ["shared/coin.js"]},
            {"route": "/de/coin/", "family": "/coin/", "asset_dependencies": ["de/words.json"]},
            {"route": "/other/", "family": "/other/", "asset_dependencies": ["other.js"]},
        ]}
        self.assertEqual(quality_context(item, inventory), {
            "affected_routes": ["/coin/", "/de/coin/"],
            "affected_dependencies": ["de/words.json", "shared/coin.js"],
            "new_routes_require_contracts": ["/new/"],
        })
