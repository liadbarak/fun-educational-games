"""Lightweight sampling for production, using the existing body verifier."""
import argparse
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

from production_integrity import ORIGIN, check_resource, check_site, load_deployment_manifest, scan

CORE = {"/", "/shared/style.css", "/shared/shell.js", "/maketen/", "/riddles/",
        "/riddles/riddles.en.json", "/sitemap.xml"}
ROTATION_SIZE = 17


def sample(resources, slot):
    ordered = sorted(resources, key=lambda entry: entry["url"])
    core = [item for item in ordered if item["url"] in CORE]
    rotating = [item for item in ordered if item["url"] not in CORE]
    if not rotating:
        return core
    start = slot * ROTATION_SIZE % len(rotating)
    return core + [rotating[(start + offset) % len(rotating)]
                   for offset in range(min(ROTATION_SIZE, len(rotating)))]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--revision", required=True)
    parser.add_argument("--deployment-id", required=True)
    parser.add_argument("--artifact-manifest", type=Path)
    parser.add_argument("--reconstructed", action="store_true")
    parser.add_argument("--full", action="store_true")
    args = parser.parse_args()
    checked = datetime.now(timezone.utc)
    inventory = scan(Path.cwd(), args.revision)
    manifest = load_deployment_manifest(args.artifact_manifest, inventory) if args.artifact_manifest else None
    if args.full:
        result = check_site(inventory, 3, manifest, retry_delay=10)
    else:
        source = manifest or inventory["source_manifest"]
        entries = sample(source["resources"], int(checked.timestamp()) // 1800)
        with ThreadPoolExecutor(max_workers=4) as workers:
            checks = list(workers.map(lambda entry: check_resource(ORIGIN, entry, 3, 10), entries))
        result = {"checked_at": checked.isoformat(), "revision": inventory["commit_sha"],
                  "basis": "validated_pages_artifact" if manifest else source["basis"],
                  "passed": all(item["passed"] for item in checks), "resources": checks}
    if args.reconstructed:
        result["basis"] = "reconstructed_pages_source"
    result["monitor_scope"] = "comprehensive HTTP" if args.full else "rotating HTTP sample"
    result["deployment_id"] = args.deployment_id
    print(json.dumps(result, indent=2, sort_keys=True))
    return int(not result["passed"])


if __name__ == "__main__":
    sys.exit(main())
