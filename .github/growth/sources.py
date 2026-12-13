"""Optional source adapters. No network calls or persistence."""
import csv
import math
import re
import unicodedata
from datetime import datetime
from pathlib import Path

ALIASES = {
    "top pages": "page", "הדפים המובילים": "page",
    "top queries": "query", "השאילתות המובילות": "query",
    "country": "country", "מדינה": "country",
    "device": "device", "מכשיר": "device",
    "search appearance": "appearance", "תצוגת חיפוש": "appearance",
    "clicks": "clicks", "קליקים": "clicks",
    "impressions": "impressions", "הופעות": "impressions",
    "ctr": "ctr", "שיעור קליקים": "ctr",
    "position": "position", "מקום": "position",
    "date": "date", "תאריך": "date",
    "not indexed": "not_indexed", "לא נוספו לאינדקס": "not_indexed",
    "indexed": "indexed", "נוספו לאינדקס": "indexed",
    "filter": "filter", "סנן": "filter",
    "value": "value", "ערך": "value",
    "property": "property", "נכס": "property",
    "reason": "reason", "סיבה": "reason",
    "source": "source", "מקור": "source",
    "validation": "validation", "אימות": "validation",
    "pages": "affected_pages", "דפים": "affected_pages",
}
NUMBERS = {"clicks", "impressions", "position", "ctr", "indexed",
           "not_indexed", "affected_pages"}
DIMENSIONS = {"page", "query", "country", "device", "appearance", "date", "hour"}
GSC_KINDS = {
    "pages": "page", "queries": "query", "countries": "country",
    "devices": "device", "appearance": "appearance", "performance": None,
    "indexing": "date", "critical_issues": "reason", "noncritical_issues": "reason",
    "filters": "filter", "metadata": "property",
}


def clean(value):
    return "".join(c for c in value if unicodedata.category(c) != "Cf").strip()


def column(raw):
    raw = clean(raw).lower()
    if re.fullmatch(r"(hour|שעה)(\s*\(.*\))?", raw):
        return "hour"
    return ALIASES.get(raw, raw)


def numeric(key, raw):
    if not raw or raw in {"—", "-"}:
        return None
    if key == "ctr":
        if not raw.endswith("%"):
            raise ValueError("CTR must have percent suffix")
        number = float(raw[:-1].replace(",", ""))
        if not 0 <= number <= 100:
            raise ValueError("CTR outside range")
        return number / 100
    if key in {"clicks", "impressions", "indexed", "not_indexed", "affected_pages"}:
        number = int(raw.replace(",", ""))
    else:
        number = float(raw.replace(",", ""))
    if not math.isfinite(number) or number < 0:
        raise ValueError("Invalid numeric metric")
    return number


def read_gsc(path, kind):
    if kind not in GSC_KINDS:
        raise ValueError("Unknown GSC table kind")
    with Path(path).open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.reader(stream)
        raw_headers = next(reader, [])
        headers = [column(h) for h in raw_headers]
        if not headers or len(set(headers)) != len(headers):
            raise ValueError("Missing or duplicate columns")
        dim = GSC_KINDS[kind]
        if dim and dim not in headers:
            raise ValueError("Missing table dimension")
        if kind in {"pages", "queries", "countries", "devices", "appearance", "performance"}:
            if not {"clicks", "impressions", "ctr", "position"} <= set(headers):
                raise ValueError("Missing performance metrics")
            if kind == "performance" and len({"date", "hour"} & set(headers)) != 1:
                raise ValueError("Expected one time dimension")
        elif kind == "indexing" and not {"indexed", "not_indexed"} <= set(headers):
            raise ValueError("Missing indexing metrics")
        elif kind.endswith("_issues") and "affected_pages" not in headers:
            raise ValueError("Missing affected pages")
        elif kind in {"filters", "metadata"} and "value" not in headers:
            raise ValueError("Missing value column")
        rows = []
        for fields in reader:
            if not fields:
                continue
            if len(fields) != len(headers):
                raise ValueError("Invalid row width")
            row = {}
            for key, value in zip(headers, fields):
                value = clean(value)
                row[key] = numeric(key, value) if key in NUMBERS else value
                if key in {"date", "hour"} and value:
                    datetime.fromisoformat(value)
            rows.append(row)
    return {"kind": kind, "status": "available", "rows": rows,
            "columns": headers, "source_columns": raw_headers}


def unavailable(source, reason="not_configured"):
    return {"source": source, "status": "unavailable", "reason": reason, "tables": {}}


def load_gsc(files):
    """Explicit kind -> path mapping avoids guessing which chart export is which."""
    if not files:
        return unavailable("gsc")
    tables = {}
    for kind, path in sorted(files.items()):
        try:
            tables[kind] = read_gsc(path, kind)
        except (OSError, UnicodeError, ValueError, csv.Error):
            # Do not include paths, raw rows, or exception messages in logs/results.
            tables[kind] = {"kind": kind, "status": "invalid", "rows": []}
    good = sum(t["status"] == "available" for t in tables.values())
    status = "available" if good == len(tables) else "partial" if good else "unavailable"
    return {"source": "gsc", "status": status, "tables": tables,
            "limitations": ["Independent export dimensions cannot be joined as if row-level events.",
                            "Export filter text and time headers are retained; freshness must be assessed before use.",
                            "Empty tables are available with zero rows, not missing data."]}


def load_ga4(provider=None):
    """Reserved adapter interface; caller supplies an approved local provider later."""
    if provider is None:
        return unavailable("ga4")
    result = provider()
    if not isinstance(result, dict) or result.get("source") != "ga4" or result.get("status") not in {"available", "partial", "unavailable"} or not isinstance(result.get("tables"), dict):
        raise ValueError("Invalid GA4 adapter contract")
    return result
