#!/usr/bin/env python3
"""Capture and verify FastAPI OpenAPI contract parity without starting a live port."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Dict, Set

ROOT = Path(__file__).resolve().parents[1]
BACKEND_DIR = ROOT / "backend"
BASELINE_PATH = ROOT / "scripts" / "snapshots" / "openapi_baseline.json"

if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))


def extract_contract() -> Dict[str, list]:
    """Import FastAPI app and extract sorted route+method signatures."""
    from app.main import app  # noqa: WPS433

    spec = app.openapi()
    routes: Dict[str, list] = {}
    for path, methods in sorted(spec.get("paths", {}).items()):
        routes[path] = sorted(methods.keys())
    return {"title": spec.get("info", {}).get("title", ""), "routes": routes}


def main() -> int:
    parser = argparse.ArgumentParser(description="OpenAPI snapshot capture & verify.")
    parser.add_argument("action", choices=["capture", "verify"])
    args = parser.parse_args()

    current = extract_contract()
    if args.action == "capture":
        BASELINE_PATH.parent.mkdir(parents=True, exist_ok=True)
        BASELINE_PATH.write_text(json.dumps(current, indent=2), encoding="utf-8")
        print(f"SNAPSHOT_CAPTURED: {len(current['routes'])} paths -> {BASELINE_PATH}")
        return 0

    if not BASELINE_PATH.exists():
        print("ERROR: baseline snapshot missing; run capture first.")
        return 1

    baseline = json.loads(BASELINE_PATH.read_text(encoding="utf-8"))
    base_routes: Dict[str, list] = baseline.get("routes", {})
    curr_routes: Dict[str, list] = current.get("routes", {})

    missing: Set[str] = set(base_routes.keys()) - set(curr_routes.keys())
    method_diffs = []
    for path, methods in base_routes.items():
        if path in curr_routes:
            lost = set(methods) - set(curr_routes[path])
            if lost:
                method_diffs.append(f"{path} lost methods {sorted(lost)}")

    if missing or method_diffs:
        print(f"SNAPSHOT_VERIFY_FAILED: missing={sorted(missing)} method_diffs={method_diffs}")
        return 1

    print(f"SNAPSHOT_VERIFY_OK: {len(curr_routes)} paths matched baseline ({len(base_routes)}).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
