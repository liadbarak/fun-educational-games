"""Build and verify a non-publishing GitHub Pages artifact from Site Inventory."""
import argparse
import hashlib
import io
import json
import sys
import tarfile
from pathlib import Path, PurePosixPath

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "inventory"))
from scan import EXCLUDED, git, scan

# This CLI validator is not part of the served Riddles controller.
SUPPORT_ONLY = {"CNAME", "riddles/validate.js"}
ARCHIVE_LIMIT = 1024 ** 3



def support_path(path):
    parts = PurePosixPath(path).parts
    return (path in SUPPORT_ONLY or parts[0] in EXCLUDED - {"shared"}
            or any(part.startswith(".") for part in parts)
            or path.endswith((".test.js", ".tests.js")))


def source_manifest(root, revision):
    inventory = scan(root, revision)
    source = inventory["source_manifest"]["resources"]
    for page in inventory["pages"]:
        for path in page["asset_dependencies"]:
            if support_path(path):
                raise ValueError(f"Route {page['route']} depends on a support file: {path}")
    return {
        "basis": "pages_shadow_source",
        "revision": inventory["commit_sha"],
        "resources": [entry for entry in source if not support_path(entry["path"])],
    }


def sha256_file(file):
    digest = hashlib.sha256()
    for chunk in iter(lambda: file.read(64 * 1024), b""):
        digest.update(chunk)
    return digest.hexdigest()


def archive_name(name):
    path = name.removeprefix("./")
    parts = path.split("/")
    if not path or any(part in {"", ".", ".."} for part in parts) or "\\" in path:
        raise ValueError(f"Invalid archive path: {name}")
    if any(ord(char) < 32 for char in path):
        raise ValueError(f"Invalid archive path: {name!r}")
    return path


def expected_files(manifest):
    files = {}
    for entry in manifest["resources"]:
        path = entry["path"]
        if archive_name(path) != path or path in files:
            raise ValueError(f"Invalid or duplicate expected path: {path}")
        if support_path(path):
            raise ValueError(f"Expected manifest contains a support file: {path}")
        files[path] = entry
    if "index.html" not in files:
        raise ValueError("Expected files must include the root index.html")
    return files


def build_archive(root, manifest, archive_path):
    files = expected_files(manifest)
    revision = manifest["revision"]
    tree = git(root, "ls-tree", "-r", "-z", revision).decode().split("\0")
    modes = {}
    for entry in filter(None, tree):
        fields, path = entry.split("\t", 1)
        modes[path] = fields.split()[0]

    with tarfile.open(archive_path, "w", format=tarfile.PAX_FORMAT) as archive:
        for path, expected in sorted(files.items()):
            if modes.get(path) not in {"100644", "100755"}:
                raise ValueError(f"Expected public path is not a regular Git file: {path}")
            body = git(root, "show", f"{revision}:{path}")
            if len(body) != expected["bytes"] or hashlib.sha256(body).hexdigest() != expected["sha256"]:
                raise ValueError(f"Source bytes changed while packaging: {path}")
            member = tarfile.TarInfo(path)
            member.mode = 0o644
            member.size = len(body)
            archive.addfile(member, io.BytesIO(body))


def inspect_archive(archive_path, manifest):
    expected = expected_files(manifest)
    directories = {str(parent) for path in expected
                   for parent in PurePosixPath(path).parents}
    files = {}
    names = set()
    issues = []
    size = digest = None
    try:
        size = archive_path.stat().st_size
        if size > ARCHIVE_LIMIT:
            raise ValueError("Archive exceeds the 1 GiB shadow build limit")
        with archive_path.open("rb") as raw:
            if size < 1024 or size % 512:
                raise ValueError("Invalid tar size or truncated end marker")
            raw.seek(-1024, io.SEEK_END)
            if raw.read() != bytes(1024):
                raise ValueError("Invalid or missing tar end marker")
            raw.seek(0)
            digest = sha256_file(raw)
        with tarfile.open(archive_path, "r:") as archive:
            for member in archive:
                if member.isdir() and member.name in {".", "./"}:
                    continue
                path = archive_name(member.name)
                if path in names:
                    issues.append({"kind": "duplicate_path", "path": path})
                    continue
                names.add(path)
                if member.isdir():
                    if path not in directories:
                        issues.append({"kind": "unexpected_directory", "path": path})
                    continue
                if member.type not in {tarfile.REGTYPE, tarfile.AREGTYPE} or member.sparse:
                    issues.append({"kind": "unsupported_entry", "path": path})
                    continue
                if path not in expected:
                    issues.append({"kind": "unexpected_file", "path": path})
                    files[path] = {"bytes": member.size}
                    continue
                with archive.extractfile(member) as content:
                    actual_hash = sha256_file(content)
                actual = {"bytes": member.size, "sha256": actual_hash}
                files[path] = actual
                if not member.size:
                    issues.append({"kind": "empty_file", "path": path})
                if any(actual[k] != expected[path][k] for k in actual):
                    issues.append({"kind": "content_mismatch", "path": path,
                                   "expected": {k: expected[path][k] for k in actual}, "actual": actual})
            # Reject concealed data after tar's first end marker. A canonical
            # archive can contain padding there but no more payload bytes.
            archive.fileobj.seek(archive.offset)
            for block in iter(lambda: archive.fileobj.read(64 * 1024), b""):
                if any(block):
                    raise ValueError("Unexpected nonzero data after the final tar member")
    except (OSError, ValueError, tarfile.TarError) as error:
        issues.append({"kind": "invalid_archive", "detail": str(error)})
    issues.extend({"kind": "missing_file", "path": path} for path in sorted(expected.keys() - files.keys()))
    return {"passed": not issues, "revision": manifest["revision"],
            "basis": manifest["basis"], "archive_sha256": digest, "archive_bytes": size,
            "expected_files": len(expected), "observed_files": len(files), "issues": issues}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    build = commands.add_parser("build")
    build.add_argument("--root", type=Path, default=Path.cwd())
    build.add_argument("--revision", default="HEAD")
    for command in [build, commands.add_parser("verify")]:
        command.add_argument("--archive", type=Path, required=True)
        command.add_argument("--manifest", type=Path, required=True)
    args = parser.parse_args()

    if args.command == "build":
        manifest = source_manifest(args.root, args.revision)
        args.manifest.write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n", encoding="utf-8")
        build_archive(args.root, manifest, args.archive)
        return 0
    manifest = json.loads(args.manifest.read_text(encoding="utf-8"))
    report = inspect_archive(args.archive, manifest)
    print(json.dumps(report, indent=2, sort_keys=True))
    return int(not report["passed"])


if __name__ == "__main__":
    sys.exit(main())
