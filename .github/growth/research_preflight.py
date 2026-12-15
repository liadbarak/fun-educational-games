"""Read-only research preflight and completion checks; no network or writes."""
from urllib.parse import urlsplit

ROLES = ("new_games", "optimization", "localization", "content_expansion")
REQUIRED_STAGES = ("inputs", "inventory", "qa", "market_research", "comparison", "scoring", "guardian", "portfolio")

def normalize_route(route):
    return "/" + urlsplit(route).path.strip("/").removesuffix("/index.html").strip("/") + "/" if urlsplit(route).path.strip("/") else "/"

def screen_new_product(proposed_routes, inventory, aliases=()):
    """Run before market research. Aliases are explicit owner/inventory mappings."""
    existing = {normalize_route(p["route"]) for p in inventory["pages"]}
    matches = sorted(existing & {normalize_route(r) for r in [*proposed_routes, *aliases]})
    return {"eligible": not matches, "existing_routes": matches,
            "redirect_to": ["optimization", "localization", "content_expansion"] if matches else []}

def completion_status(stages, roles):
    """Missing evidence is never success; callers must supply observed stage results."""
    missing = [s for s in REQUIRED_STAGES if stages.get(s) != "completed"]
    missing_roles = [r for r in ROLES if roles.get(r) != "completed"]
    return {"status": "PARTIAL" if missing or missing_roles else "COMPLETE",
            "missing_stages": missing, "missing_roles": missing_roles}
