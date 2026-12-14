"""Compare source-level inventory findings without hiding existing defects."""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "inventory"))
from scan import scan


def regression_delta(base, candidate):
    """Return new findings and protected source routes removed by a change."""
    def keys(data):
        return {json.dumps(x, sort_keys=True) for x in data["quality_findings"]}

    new = [json.loads(x) for x in sorted(keys(candidate) - keys(base))]
    existing = [json.loads(x) for x in sorted(keys(candidate) & keys(base))]
    resolved = [json.loads(x) for x in sorted(keys(base) - keys(candidate))]
    removed = sorted({p["route"] for p in base["pages"]} -
                     {p["route"] for p in candidate["pages"]})
    def assets(data):
        return {item["path"] for item in data.get("source_manifest", {}).get("resources", [])
                if not item["path"].endswith(".html")}

    return {"removed_assets": sorted(assets(base) - assets(candidate)),
            "new_findings": new, "existing_findings": existing,
            "resolved_findings": resolved, "removed_routes": removed}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path.cwd())
    parser.add_argument("--base", required=True)
    parser.add_argument("--candidate", default="HEAD")
    args = parser.parse_args()
    base = scan(args.root, args.base)
    candidate = scan(args.root, args.candidate)
    result = regression_delta(base, candidate)
    result.update(base_sha=base["commit_sha"], candidate_sha=candidate["commit_sha"])
    print(json.dumps(result, indent=2, sort_keys=True))
    return int(bool(result["new_findings"] or result["removed_routes"] or result["removed_assets"]))


if __name__ == "__main__":
    sys.exit(main())
