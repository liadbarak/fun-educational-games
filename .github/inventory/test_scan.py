import json
import subprocess
import tempfile
import unittest
from pathlib import Path
from scan import scan, validate


class InventoryTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.git("init", "-q")
        self.git("config", "user.email", "test@example.invalid")
        self.git("config", "user.name", "Inventory test")
        self.put("index.html", '<html lang="en"><link rel="canonical" href="https://puzzleten.com/"><a href="game/">Game</a>')
        self.put("game/index.html", '<html lang="en"><title>Game</title><link rel="canonical" href="https://puzzleten.com/game/"><script src="../shared/shell.js?v=1"></script><h1>Play</h1>')
        self.put("es/game/index.html", '<html lang="es"><link rel="canonical" href="https://puzzleten.com/es/game/"><link rel="alternate" hreflang="en" href="https://puzzleten.com/game/">')
        self.put("shared/shell.js", "")
        self.put("game/README.md", "# Rules")
        self.put("tests/game.test.js", "")
        self.put("tests/index.html", "<html>")
        self.put("google123.html", "verification")
        self.put("sitemap.xml", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://puzzleten.com/</loc></url><url><loc>https://puzzleten.com/game/</loc></url></urlset>')
        self.git("add", ".")
        self.git("commit", "-qm", "fixture")

    def git(self, *args):
        return subprocess.check_output(["git", "-C", str(self.root), *args])

    def put(self, path, text):
        p = self.root / path
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")

    def test_discovery_and_findings(self):
        data = scan(self.root)
        pages = {p["route"]: p for p in data["pages"]}
        self.assertEqual(set(pages), {"/", "/game/", "/es/game/"})
        self.assertEqual(data["families"]["/game/"], ["/es/game/", "/game/"])
        self.assertEqual(pages["/game/"]["direct_shared_dependencies"], ["shared/shell.js"])
        self.assertEqual(pages["/game/"]["module_documentation"], ["game/README.md"])
        self.assertTrue(pages["/game/"]["linked_from_home"])
        self.assertFalse(pages["/es/game/"]["in_sitemap"])
        self.assertIn("tests/game.test.js", data["test_files"])
        kinds = {i["kind"] for i in data["quality_findings"]}
        self.assertIn("missing_sitemap_entry", kinds)
        self.assertIn("hreflang_not_reciprocal", kinds)

    def test_deterministic_even_with_dirty_tree(self):
        before = json.dumps(scan(self.root), sort_keys=True)
        self.put("game/index.html", "dirty")
        self.put("new/index.html", "untracked")
        self.assertEqual(before, json.dumps(scan(self.root), sort_keys=True))

    def test_validation_rejects_duplicates(self):
        data = scan(self.root)
        data["pages"].append(data["pages"][0])
        with self.assertRaises(ValueError):
            validate(data)


if __name__ == "__main__":
    unittest.main()
