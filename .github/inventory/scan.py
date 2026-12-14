"""Deterministic, read-only inventory of the tracked PuzzleTen source tree."""
import argparse
import json
import subprocess
import xml.etree.ElementTree as ET
from collections import defaultdict
from functools import lru_cache
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
from urllib.parse import urljoin, urlsplit

from assets import build_manifest, css_references, inspect_assets, srcset_references

ORIGIN = "https://puzzleten.com"
EXCLUDED = {"tests", "tools", "docs", "shared", ".github"}
SCHEMA_VERSION = 1


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.lang = None
        self.canonical = None
        self.alternates = {}
        self.robots = []
        self.links = []
        self.assets = []
        self.resource_refs = []
        self.title = ""
        self.headings = []
        self.capture = None
        self.buffer = []
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        rel = (a.get("rel") or "").lower().split()
        if tag == "html":
            self.lang = a.get("lang")
        elif tag == "link":
            href = a.get("href")
            if href and "canonical" in rel:
                self.canonical = href
            if href and "alternate" in rel and a.get("hreflang"):
                self.alternates[a["hreflang"]] = href
            if href and ("stylesheet" in rel or "preload" in rel):
                self.assets.append(href)
        elif tag == "meta" and (a.get("name") or "").lower() == "robots":
            self.robots.append(a.get("content") or "")
        elif tag == "a" and a.get("href"):
            self.links.append(a["href"])
        elif tag == "script" and a.get("src"):
            self.assets.append(a["src"])
        if tag == "script" and a.get("src"):
            self.resource_refs.append(a["src"])
        if tag == "link" and a.get("href") and {"stylesheet", "preload", "modulepreload", "icon", "apple-touch-icon"}.intersection(rel):
            self.resource_refs.append(a["href"])
        if tag in {"img", "source", "video", "audio", "track", "iframe", "input"}:
            self.resource_refs.extend(a[key] for key in ("src", "poster") if a.get(key))
        if tag in {"image", "use"}:
            self.resource_refs.extend(a[key] for key in ("href", "xlink:href") if a.get(key))
        for key in ("srcset", "imagesrcset"):
            if a.get(key):
                self.resource_refs.extend(srcset_references(a[key]))
        if a.get("style"):
            self.resource_refs.extend(css_references(a["style"]))
        if tag in {"title", "h1", "h2", "h3", "style"}:
            self.capture = tag
            self.buffer = []

    def handle_data(self, data):
        if self.capture:
            self.buffer.append(data)

    def handle_endtag(self, tag):
        if tag == self.capture:
            value = " ".join("".join(self.buffer).split())
            if tag == "title":
                self.title = value
            elif tag == "style":
                self.resource_refs.extend(css_references("".join(self.buffer)))
            elif value:
                self.headings.append(value)
            self.capture = None


def git(root, *args):
    return subprocess.check_output(["git", "-C", str(root), *args])


def route(path):
    if path == "index.html":
        return "/"
    if path.endswith("/index.html"):
        return "/" + path[:-len("index.html")]
    return "/" + path


def local_url(base, href):
    u = urlsplit(urljoin(ORIGIN + base, href))
    if u.scheme != "https" or u.netloc != urlsplit(ORIGIN).netloc:
        return None
    path = u.path or "/"
    return route(path.lstrip("/")) if path.endswith("/index.html") else path


def scan(root, revision="HEAD"):
    # Resolve a commit once and read its blobs, never the dirty working tree.
    sha = git(root, "rev-parse", "--verify", revision + "^{commit}").decode().strip()
    paths = git(root, "ls-tree", "-r", "--name-only", "-z", sha).decode().split("\0")
    paths = sorted(p for p in paths if p)
    path_set = set(paths)

    @lru_cache(maxsize=None)
    def read_bytes(path):
        return git(root, "show", sha + ":" + path)

    def read(path):
        return read_bytes(path).decode("utf-8")

    sitemap = ET.fromstring(read("sitemap.xml"))
    urls = {x.text.strip() for x in sitemap.findall(".//{*}loc") if x.text}
    docs = [p for p in paths if PurePosixPath(p).name.lower() in {"readme.md", "agents.md"} or p.startswith("docs/") and p.endswith(".md")]
    tests = [p for p in paths if p.startswith("tests/") or p.endswith((".test.js", ".tests.js", "_test.py", "test_scan.py"))]
    pages = []
    parsed = {}
    issues = []
    for p in paths:
        if not p.endswith(".html") or p.split("/")[0] in EXCLUDED or p.startswith(".") or ("/" not in p and p.startswith("google")):
            continue
        html = Page(read(p))
        r = route(p)
        parsed[r] = html
        parts = PurePosixPath(p).parts
        # A locale prefix is inferred only when it matches the declared language.
        localized = len(parts) >= 3 and parts[0] == html.lang
        module = parts[int(localized)] if len(parts) > 1 else None
        family = "/" + "/".join(parts[1:]) if localized else r
        if family.endswith("/index.html"):
            family = route(family.lstrip("/"))
        refs = sorted({x.lstrip("/") for a in html.assets if (x := local_url(r, a))})
        links = sorted({x for a in html.links if (x := local_url(r, a))})
        noindex = any("noindex" in v.lower().replace(",", " ").split() for v in html.robots)
        page = {
            "path": p, "route": r, "language": html.lang, "family": family,
            "module": module, "title": html.title, "headings": html.headings,
            "canonical": html.canonical, "hreflang": html.alternates,
            "noindex": noindex, "in_sitemap": ORIGIN + r in urls,
            "internal_links": links, "local_assets": refs,
            "direct_shared_dependencies": [x for x in refs if x.startswith("shared/")],
            "module_documentation": [x for x in docs if module and x.startswith(module + "/")],
        }
        pages.append(page)
        if not noindex and not page["in_sitemap"]:
            issues.append({"kind": "missing_sitemap_entry", "route": r})
        if html.canonical != ORIGIN + r:
            issues.append({"kind": "canonical_missing_or_different", "route": r, "observed": html.canonical})
        for asset in refs:
            if asset not in path_set:
                issues.append({"kind": "missing_local_asset", "route": r, "path": asset})

    by_route = {p["route"]: p for p in pages}
    families = defaultdict(list)
    for page in pages:
        families[page["family"]].append(page["route"])
        for lang, href in page["hreflang"].items():
            target = by_route.get(local_url(page["route"], href))
            if not target:
                issues.append({"kind": "hreflang_target_missing", "route": page["route"], "language": lang})
            elif lang != "x-default":
                if target["language"] != lang:
                    issues.append({"kind": "hreflang_language_mismatch", "route": page["route"], "language": lang})
                if page["language"] and target["hreflang"].get(page["language"]) != ORIGIN + page["route"]:
                    issues.append({"kind": "hreflang_not_reciprocal", "route": page["route"], "language": lang})
    for url in sorted(urls):
        if url.startswith(ORIGIN + "/") and url[len(ORIGIN):] not in by_route:
            issues.append({"kind": "sitemap_route_not_found", "url": url})
    for routes in families.values():
        if len(routes) > 1:
            for r in routes:
                for other in routes:
                    lang = by_route[other]["language"]
                    if lang and by_route[r]["hreflang"].get(lang) != ORIGIN + other:
                        issues.append({"kind": "language_family_link_missing", "route": r, "target": other})

    home_links = set(by_route.get("/", {}).get("internal_links", []))
    for page in pages:
        page["linked_from_home"] = page["route"] in home_links
    resources, asset_findings = inspect_assets(pages, parsed, path_set, read_bytes, local_url)
    manifest, manifest_findings = build_manifest(pages, paths, resources, read_bytes, EXCLUDED)
    issues += asset_findings + manifest_findings
    issues = list({json.dumps(issue, sort_keys=True): issue for issue in issues}.values())
    inventory = {
        "schema_version": SCHEMA_VERSION, "commit_sha": sha, "origin": ORIGIN,
        "pages": pages,
        "source_manifest": {"basis": "tracked_source", "resources": manifest}, "families": dict(sorted(families.items())),
        "documentation": docs, "test_files": tests,
        "workflows": [p for p in paths if p.startswith(".github/workflows/")],
        "shared_files": [p for p in paths if p.startswith("shared/")],
        "quality_findings": sorted(issues, key=lambda x: json.dumps(x, sort_keys=True)),
        "limitations": ["Source snapshot, not deployment or indexing status.",
                         "Headings are observed text, not a verified feature taxonomy.",
                         "Asset graph covers literal HTML, CSS and module references and declared runtime paths. Computed references require browser coverage.",
                         "Test files are discovered, not mapped to coverage or execution results.",
                         "Robots.txt rules and JS-generated links are not evaluated."],
    }
    validate(inventory)
    return inventory


def validate(data):
    if data["schema_version"] != SCHEMA_VERSION or len(data["commit_sha"]) != 40:
        raise ValueError("Invalid version or commit")
    routes = [p["route"] for p in data["pages"]]
    if len(set(routes)) != len(routes) or "/" not in routes:
        raise ValueError("Duplicate routes or missing homepage")
    members = [r for rs in data["families"].values() for r in rs]
    if sorted(members) != sorted(routes):
        raise ValueError("Family membership does not partition pages")
    for p in data["pages"]:
        if not p["path"].endswith(".html") or p["route"] != route(p["path"]):
            raise ValueError("Invalid page path")
        if not isinstance(p["in_sitemap"], bool) or not isinstance(p["noindex"], bool):
            raise ValueError("Invalid page flags")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument("--revision", default="HEAD")
    args = parser.parse_args()
    print(json.dumps(scan(args.root, args.revision), ensure_ascii=False, sort_keys=True, indent=2))


if __name__ == "__main__":
    main()
