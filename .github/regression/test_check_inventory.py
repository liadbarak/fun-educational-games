import unittest
from check_inventory import regression_delta


def fixture(routes, findings):
    return {"pages": [{"route": r} for r in routes], "quality_findings": findings}


class DeltaTests(unittest.TestCase):
    def test_existing_findings_are_reported_not_new(self):
        issue = {"kind": "missing_sitemap_entry", "route": "/game/"}
        a = fixture(["/", "/game/"], [issue])
        result = regression_delta(a, a)
        self.assertEqual(result["existing_findings"], [issue])
        self.assertEqual(result["new_findings"], [])
        self.assertEqual(result["removed_routes"], [])

    def test_new_finding_and_removed_route(self):
        issue = {"kind": "missing_local_asset", "route": "/", "path": "shared/a.js"}
        result = regression_delta(fixture(["/", "/game/"], []),
                                  fixture(["/"], [issue]))
        self.assertEqual(result["new_findings"], [issue])
        self.assertEqual(result["removed_routes"], ["/game/"])

    def test_removed_unreferenced_asset(self):
        base = fixture(["/"], [])
        base["source_manifest"] = {"resources": [{"path": "shared/cover.svg"}]}
        result = regression_delta(base, fixture(["/"], []))
        self.assertEqual(result["removed_assets"], ["shared/cover.svg"])

    def test_resolved_finding(self):
        issue = {"kind": "language_family_link_missing", "route": "/", "target": "/es/"}
        result = regression_delta(fixture(["/"], [issue]), fixture(["/"], []))
        self.assertEqual(result["resolved_findings"], [issue])
        self.assertEqual(result["new_findings"], [])


if __name__ == "__main__":
    unittest.main()
