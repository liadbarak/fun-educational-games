"""Compare decoded production GET responses with an exact tracked source revision."""
import argparse
import hashlib
import json
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "inventory"))
from scan import ORIGIN, scan


def check_resource(origin, expected, attempts):
    url = origin + quote(expected["url"], safe="/")
    results = []
    with tempfile.TemporaryDirectory() as directory:
        body = Path(directory) / "body"
        for attempt in range(attempts):
            # Follow no redirects. curl verifies TLS, decodes Content-Encoding
            # and reports transfer errors, including a truncated wire body.
            response = subprocess.run(
                ["curl", "--disable", "--silent", "--show-error", "--compressed",
                 "--connect-timeout", "5", "--max-time", "15",
                 "--max-filesize", str(max(1024 * 1024, expected["bytes"] * 2)),
                 "--output", str(body), "--write-out", "%{http_code}\n%{content_type}\n%header{content-length}",
                 "--", url],
                capture_output=True, text=True, check=False,
            )
            status, _, headers = response.stdout.partition("\n")
            mime, _, length = headers.partition("\n")
            result = {"http_status": int(status) if status.isdigit() else None,
                      "content_type": mime, "wire_content_length": length or None, "errors": []}
            errors = result["errors"]
            if response.returncode:
                errors.append(response.stderr.strip() or f"curl exit {response.returncode}")
            else:
                data = body.read_bytes()
                result.update(decoded_bytes=len(data), sha256=hashlib.sha256(data).hexdigest())
                if status != "200":
                    errors.append("unexpected_http_status")
                if mime.split(";", 1)[0].strip().lower() not in expected["content_types"]:
                    errors.append("unexpected_content_type")
                if not data:
                    errors.append("empty_body")
                if len(data) != expected["bytes"]:
                    errors.append("size_mismatch")
                if result["sha256"] != expected["sha256"]:
                    errors.append("hash_mismatch")
            results.append(result)
            if not errors:
                break
            if attempt + 1 < attempts:
                time.sleep(2 ** (attempt + 1))
    return {"expected": expected, "attempts": results, "passed": not results[-1]["errors"]}


def check_site(inventory, attempts):
    resources = inventory["source_manifest"]["resources"]
    with ThreadPoolExecutor(max_workers=4) as workers:
        checks = list(workers.map(lambda entry: check_resource(ORIGIN, entry, attempts), resources))
    by_path = {item["expected"]["path"]: item for item in checks}
    pages = []
    for page in inventory["pages"]:
        paths = sorted({page["path"], *page["asset_dependencies"]})
        failed = [path for path in paths if path not in by_path or not by_path[path]["passed"]]
        findings = [issue for issue in inventory["quality_findings"]
                    if issue.get("path") in paths and issue.get("route", page["route"]) == page["route"]]
        pages.append({"route": page["route"], "asset": {"passed": not findings, "checked_paths": paths, "findings": findings},
                      "functional": "unverified", "visual": "unverified",
                      "production": {"passed": not failed, "failed_paths": failed}})
    passed = all(item["passed"] for item in checks) and all(p["production"]["passed"] for p in pages)
    return {"checked_at": datetime.now(timezone.utc).isoformat(),
            "revision": inventory["commit_sha"], "basis": inventory["source_manifest"]["basis"],
            "origin": ORIGIN, "passed": passed, "pages": pages, "resources": checks}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path.cwd())
    parser.add_argument("--revision", required=True)
    parser.add_argument("--attempts", type=int, choices=(1, 2, 3), default=3)
    args = parser.parse_args()
    report = check_site(scan(args.root, args.revision), args.attempts)
    print(json.dumps(report, indent=2, sort_keys=True))
    return int(not report["passed"])


if __name__ == "__main__":
    sys.exit(main())
