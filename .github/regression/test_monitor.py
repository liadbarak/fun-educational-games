import unittest

from monitor import CORE, ROTATION_SIZE, sample


class MonitorScheduleTests(unittest.TestCase):
    def test_core_stays_covered_and_rotation_reaches_every_resource(self):
        rotating = {f"/asset-{i}.svg" for i in range(200)}
        resources = [{"url": url} for url in sorted(CORE | rotating, reverse=True)]
        observed = set()
        for slot in range(12):
            urls = {item["url"] for item in sample(resources, slot)}
            self.assertTrue(CORE <= urls)
            self.assertEqual(len(urls), len(CORE) + ROTATION_SIZE)
            observed |= urls
        self.assertEqual(observed, CORE | rotating)

    def test_small_inventory_has_no_duplicate_requests(self):
        entries = [{"url": "/"}, {"url": "/a"}, {"url": "/b"}]
        self.assertEqual(sorted(item["url"] for item in sample(entries, 100)), ["/", "/a", "/b"])


class IncidentTests(unittest.TestCase):
    def test_failure_duplicates_and_recovery(self):
        import os
        import subprocess
        import tempfile
        from pathlib import Path

        script = Path(__file__).with_name("production-incident.sh")
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            cli = root / "gh"
            cli.write_text("""#!/bin/bash
case "$1 $2" in
  "issue list") printf '%s' "$CURRENT_ISSUE" ;;
  "issue create"|"issue close") printf '%s\\n' "$1 $2" >> "$CALLS" ;;
  "run list") ;;
  "run download") exit 1 ;;
  *) exit 2 ;;
esac
""")
            cli.chmod(0o755)
            calls = root / "calls"
            env = {**os.environ, "PATH": f"{root}:{os.environ['PATH']}",
                   "CALLS": str(calls), "RUNNER_TEMP": directory,
                   "GITHUB_REPOSITORY": "fixture/site",
                   "GITHUB_SERVER_URL": "https://github.example.invalid",
                   "GITHUB_RUN_ID": "1", "REVISION": "a" * 40}
            for current, http, browser in [
                ("", "failure", "skipped"),
                ("12", "failure", "skipped"),
                ("12", "success", "skipped"),
                ("12", "success", "success"),
            ]:
                subprocess.run(["bash", script], check=True,
                               env={**env, "CURRENT_ISSUE": current,
                                    "HTTP_RESULT": http, "BROWSER_RESULT": browser})
            self.assertEqual(calls.read_text().splitlines(), ["issue create", "issue close"])
