import hashlib
import io
import subprocess
import tarfile
import tempfile
import unittest
from pathlib import Path

from artifact import build_archive, expected_files, inspect_archive


class ArtifactTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.archive = self.root / "fixture.tar"
        self.files = {"index.html": b"<h1>QA</h1>", "shared/cover.svg": b"<svg/>"}
        self.manifest = {
            "basis": "fixture",
            "revision": "test",
            "resources": [
                {"path": path, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
                for path, data in self.files.items()
            ],
        }

    def put(self, archive, name, data):
        entry = tarfile.TarInfo(name)
        entry.size = len(data)
        archive.addfile(entry, io.BytesIO(data))

    def make_tar(self, files):
        with tarfile.open(self.archive, "w") as archive:
            for name, data in files.items():
                self.put(archive, name, data)

    def report(self):
        return inspect_archive(self.archive, self.manifest)

    def test_detects_missing_empty_corrupt_and_unexpected_files(self):
        # Same length corrupt body proves the digest is checked independently.
        self.make_tar({"index.html": b"X" * len(self.files["index.html"]),
                       "shared/cover.svg": b"", "tests/debug.html": b"extra"})
        issues = {(item["kind"], item.get("path")) for item in self.report()["issues"]}
        self.assertEqual(issues, {
            ("content_mismatch", "index.html"), ("content_mismatch", "shared/cover.svg"),
            ("empty_file", "shared/cover.svg"), ("unexpected_file", "tests/debug.html"),
        })
        self.make_tar({"index.html": self.files["index.html"]})
        self.assertEqual(self.report()["issues"],
                         [{"kind": "missing_file", "path": "shared/cover.svg"}])

    def test_expected_manifest_cannot_publish_support_files(self):
        for path in ("tests/debug.html", ".github/private.json", "tools/pin-copy.json",
                     "riddles/validate.js", "riddles/validate.test.js", "CNAME"):
            with self.subTest(path=path):
                manifest = {**self.manifest, "resources": [
                    *self.manifest["resources"], {"path": path},
                ]}
                with self.assertRaisesRegex(ValueError, "support file"):
                    expected_files(manifest)

    def test_does_not_normalize_filename_case(self):
        self.make_tar({"Index.html": self.files["index.html"],
                       "shared/cover.svg": self.files["shared/cover.svg"]})
        self.assertEqual({x["kind"] for x in self.report()["issues"]},
                         {"missing_file", "unexpected_file"})

    def test_rejects_unsafe_member_names_links_and_duplicates(self):
        with tarfile.open(self.archive, "w") as archive:
            for name, data in self.files.items():
                self.put(archive, name, data)
            self.put(archive, "./index.html", self.files["index.html"])
            link = tarfile.TarInfo("other.html")
            link.type = tarfile.SYMTYPE
            link.linkname = "index.html"
            archive.addfile(link)
            self.put(archive, "../invalid.html", b"not a public path")
        self.assertEqual({x["kind"] for x in self.report()["issues"]},
                         {"duplicate_path", "unsupported_entry", "invalid_archive"})

    def test_truncation_and_trailing_data_fail(self):
        self.make_tar(self.files)
        correct = self.archive.read_bytes()
        self.archive.write_bytes(correct[:1536])
        self.assertFalse(self.report()["passed"])
        self.archive.write_bytes(correct + b"garbage".ljust(512, b"\0") + bytes(1024))
        self.assertTrue(any(x["kind"] == "invalid_archive" for x in self.report()["issues"]))

    def test_clean_archive_is_deterministic_and_uses_tracked_revision(self):
        for name, data in self.files.items():
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        def git(*args):
            return subprocess.check_output(["git", "-C", str(self.root), *args], text=True).strip()
        git("init", "-q")
        git("add", "index.html", "shared")
        git("-c", "user.name=QA fixture", "-c", "user.email=qa@example.invalid",
            "commit", "-qm", "fixture")
        self.manifest["revision"] = git("rev-parse", "HEAD")
        build_archive(self.root, self.manifest, self.archive)
        first = self.archive.read_bytes()
        (self.root / "index.html").write_bytes(b"dirty working directory")
        build_archive(self.root, self.manifest, self.archive)
        self.assertEqual(first, self.archive.read_bytes())
        self.assertTrue(self.report()["passed"])
