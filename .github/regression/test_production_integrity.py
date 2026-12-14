import json
import tempfile
from pathlib import Path
import gzip
import hashlib
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from production_integrity import check_resource, load_deployment_manifest

PAYLOAD = b'.game { display: block; }'


class FixtureHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        body = {
            "/good.css": gzip.compress(PAYLOAD),
            "/empty.css": b"",
            "/corrupt.css": b"X" * len(PAYLOAD),
            "/wrong-type.css": PAYLOAD,
            "/redirect.css": b"",
            "/truncated.css": PAYLOAD[:-1],
        }[self.path]
        self.send_response(302 if self.path == "/redirect.css" else 200)
        self.send_header("Content-Length", str(len(PAYLOAD) if self.path == "/truncated.css" else len(body)))
        self.send_header("Content-Type", "text/html" if self.path == "/wrong-type.css" else "text/css")
        if self.path == "/good.css":
            self.send_header("Content-Encoding", "gzip")
        if self.path == "/redirect.css":
            self.send_header("Location", "/good.css")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *_):
        pass


class ProductionIntegrityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        server = ThreadingHTTPServer(("127.0.0.1", 0), FixtureHandler)
        cls.origin = f"http://127.0.0.1:{server.server_port}"
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        cls.addClassCleanup(server.server_close)
        cls.addClassCleanup(thread.join, 5)
        cls.addClassCleanup(server.shutdown)

    def check(self, name):
        return check_resource(self.origin, {"url": name, "bytes": len(PAYLOAD),
                              "sha256": hashlib.sha256(PAYLOAD).hexdigest(),
                              "content_types": ["text/css"]}, 1)

    def test_decoded_compressed_response_passes(self):
        self.assertTrue(self.check("/good.css")["passed"])

    def test_http_200_with_empty_body_fails(self):
        result = self.check("/empty.css")
        self.assertFalse(result["passed"])
        self.assertEqual(result["attempts"][0]["http_status"], 200)
        self.assertIn("empty_body", result["attempts"][0]["errors"])

    def test_same_size_corruption_fails_hash(self):
        result = self.check("/corrupt.css")
        self.assertFalse(result["passed"])
        self.assertEqual(result["attempts"][0]["errors"], ["hash_mismatch"])

    def test_wrong_content_type_fails_even_with_correct_hash(self):
        self.assertEqual(self.check("/wrong-type.css")["attempts"][0]["errors"],
                         ["unexpected_content_type"])

    def test_redirect_and_truncated_transfer_fail(self):
        self.assertIn("unexpected_http_status", self.check("/redirect.css")["attempts"][0]["errors"])
        self.assertFalse(self.check("/truncated.css")["passed"])

class DeploymentManifestTests(unittest.TestCase):
    def test_requires_matching_revision_resources_and_route_coverage(self):
        page = {"path": "index.html", "route": "/", "asset_dependencies": ["app.js"]}
        resources = [{"path": "index.html"}, {"path": "app.js"}, {"path": "tools.js"}]
        inventory = {"commit_sha": "a" * 40, "pages": [page],
                     "source_manifest": {"resources": resources}}
        manifest = {"basis": "pages_shadow_source", "revision": "a" * 40,
                    "resources": resources[:2]}
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "manifest.json"
            path.write_text(json.dumps(manifest))
            self.assertEqual(load_deployment_manifest(path, inventory), manifest)
            for change, error in [
                ({"revision": "b" * 40}, "checked deployment revision"),
                ({"resources": resources[:1]}, "route or dependency"),
                ({"resources": [*resources[:2], {"path": "unexpected.js"}]}, "unknown"),
                ({"resources": [*resources[:2], resources[0]]}, "duplicate"),
            ]:
                path.write_text(json.dumps({**manifest, **change}))
                with self.assertRaisesRegex(ValueError, error):
                    load_deployment_manifest(path, inventory)
