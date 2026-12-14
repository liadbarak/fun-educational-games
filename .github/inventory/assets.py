"""Source asset discovery and validation for Site Inventory."""
import hashlib
import json
import re
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import PurePosixPath
from urllib.parse import unquote

MIME_TYPES = {
    ".html": ("text/html",),
    ".js": ("application/javascript", "text/javascript"),
    ".mjs": ("application/javascript", "text/javascript"),
    ".css": ("text/css",),
    ".svg": ("image/svg+xml",),
    ".json": ("application/json",),
    ".xml": ("application/xml", "text/xml"),
    ".txt": ("text/plain",),
    ".png": ("image/png",),
    ".jpg": ("image/jpeg",),
    ".jpeg": ("image/jpeg",),
    ".gif": ("image/gif",),
    ".webp": ("image/webp",),
    ".avif": ("image/avif",),
    ".ico": ("image/x-icon", "image/vnd.microsoft.icon"),
    ".woff": ("font/woff", "application/font-woff"),
    ".woff2": ("font/woff2",),
    ".ttf": ("font/ttf",),
    ".otf": ("font/otf",),
}
CSS_REFERENCE = re.compile(
    r"""url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"]+))\s*\)|@import\s+(?:"([^"]+)"|'([^']+)')""",
    re.IGNORECASE,
)
MODULE_REFERENCE = re.compile(
    r"""\b(?:import\s*(?:\(\s*)?|(?:import|export)\s+[^;"'\n]+?\s+from\s*)["']([^"']+)["']"""
)
# Runtime paths below are relative to the document, unlike module imports.
RUNTIME_ASSETS = {"/riddles/": ("riddles.en.json",)}


def css_references(source):
    for groups in CSS_REFERENCE.findall(re.sub(r"/\*.*?\*/", "", source, flags=re.S)):
        yield next(value.strip() for value in groups if value)


def srcset_references(value):
    # HTML's URL token can contain commas (notably in data URLs). A trailing
    # comma ends a candidate without a descriptor.
    while value := value.lstrip(" ,\t\n\r\f"):
        token = re.match(r"\S+", value)[0]
        yield token.rstrip(",")
        value = value[len(token):]
        if not token.endswith(","):
            value = value.partition(",")[2]


def invalid_asset(path, body):
    if not body:
        return "empty_local_asset"
    suffix = PurePosixPath(path).suffix.lower()
    try:
        if suffix == ".json":
            json.loads(body, parse_constant=reject_json_constant)
        elif suffix in {".xml", ".svg"}:
            root = ET.fromstring(body)
            if suffix == ".svg" and root.tag != "{http://www.w3.org/2000/svg}svg":
                return "invalid_local_asset"
    except (ValueError, ET.ParseError):
        return "invalid_local_asset"
    return None


def reject_json_constant(value):
    raise ValueError(f"Invalid JSON constant: {value}")


def inspect_assets(pages, parsed, paths, read, local_url):
    folded = defaultdict(list)
    for path in sorted(paths):
        folded[path.casefold()].append(path)
    by_route = {page["route"]: page["path"] for page in pages}
    resource_paths = set()
    findings = []

    for page in pages:
        route = page["route"]
        html = parsed[route]
        seen = set()
        edges = set()
        pending = [(route, page["path"], ref)
                   for ref in html.resource_refs + list(RUNTIME_ASSETS.get(route, ()))]

        while pending:
            base, source, ref = pending.pop()
            if not ref or ref.startswith("#"):
                continue
            target = local_url(base, ref)
            if not target:
                continue
            path = unquote(target.lstrip("/"))
            edges.add((source, path))
            if path in seen:
                continue
            seen.add(path)
            if path not in paths:
                matches = folded[path.casefold()]
                finding = {"kind": "case_mismatched_asset" if matches else "missing_local_asset",
                           "route": route, "path": path}
                if matches:
                    finding["tracked_paths"] = matches
                findings.append(finding)
                continue
            resource_paths.add(path)
            suffix = PurePosixPath(path).suffix.lower()
            if suffix == ".css":
                refs = css_references(read(path).decode("utf-8"))
            elif suffix in {".js", ".mjs"}:
                refs = (value for value in MODULE_REFERENCE.findall(read(path).decode("utf-8"))
                        if value.startswith(("./", "../", "/", "https:", "http:")))
            else:
                refs = ()
            pending.extend(("/" + path, path, value) for value in refs)

        for link in page["internal_links"]:
            dest = unquote(link)
            if dest not in by_route and dest.lstrip("/") not in paths:
                findings.append({"kind": "broken_internal_link", "route": route, "path": dest})
        page["asset_dependencies"] = sorted(seen)
        page["asset_edges"] = [{"source": source, "path": path} for source, path in sorted(edges)]

    return resource_paths, findings


def build_manifest(pages, paths, resources, read, excluded):
    public = {page["path"]: page["route"] for page in pages}
    for path in paths:
        first = path.split("/")[0]
        suffix = PurePosixPath(path).suffix.lower()
        if first in excluded or first.startswith("."):
            continue
        if (suffix in MIME_TYPES and suffix != ".html"
                and not path.endswith((".test.js", ".tests.js"))):
            public.setdefault(path, "/" + path)
        if "/" not in path and re.fullmatch(r"google[a-zA-Z0-9]+\.html", path):
            public.setdefault(path, "/" + path)
    for path in resources:
        public.setdefault(path, "/" + path)

    manifest = []
    issues = []
    for path, url in sorted(public.items()):
        body = read(path)
        if kind := invalid_asset(path, body):
            issues.append({"kind": kind, "path": path})
        types = MIME_TYPES.get(PurePosixPath(path).suffix.lower())
        if not types:
            issues.append({"kind": "unsupported_asset_type", "path": path})
        manifest.append({"path": path, "url": url, "bytes": len(body),
                         "sha256": hashlib.sha256(body).hexdigest(), "content_types": types or ()})
    return manifest, issues
