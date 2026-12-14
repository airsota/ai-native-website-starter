#!/usr/bin/env python3
"""Automated Code Health, Size Ceiling, Async Safety & Performance Audit (Spec 40 §6.2)."""

from __future__ import annotations

import ast
import re
import sys
from pathlib import Path
from typing import List, Tuple

ROOT = Path(__file__).resolve().parents[1]
BACKEND_APP = ROOT / "backend" / "app"
WEB_SRC = ROOT / "web" / "src"

HARD_LINE_LIMIT = 500
WARN_LINE_LIMIT = 400
ROUTER_FUNC_LIMIT = 80
SERVICE_FUNC_LIMIT = 150
MAX_CLIENT_JSON_BYTES = 50 * 1024

BLOCKING_CALLS = {"requests", "urllib", "sleep"}
SECRET_PATTERNS = [
    re.compile(r"AIza[0-9A-Za-z\-_]{35}"),
    re.compile(r"sk-[0-9A-Za-z]{20,}"),
    re.compile(r"JWT_SECRET\s*=\s*['\"][^'\"]+['\"]"),
]
JSON_IMPORT_RE = re.compile(r"""import\s+[^;]*from\s+['"]([^'"]+\.json)['"]""")
SMALL_FONT_RE = re.compile(r"""(?:text-\[(?:8|9|10|11|12)px\]|\btext-xs\b)""")


def check_python_file(fp: Path) -> Tuple[List[str], List[str]]:
    """Audit a Python file for line ceiling, function length, blocking IO, and secrets."""
    errors: List[str] = []
    warnings: List[str] = []
    text = fp.read_text(encoding="utf-8")
    lines = text.splitlines()
    rel = fp.relative_to(ROOT)

    if len(lines) > HARD_LINE_LIMIT:
        errors.append(f"{rel}: {len(lines)} lines > {HARD_LINE_LIMIT} hard limit")
    elif len(lines) > WARN_LINE_LIMIT:
        warnings.append(f"{rel}: {len(lines)} lines > {WARN_LINE_LIMIT} split threshold")

    for pat in SECRET_PATTERNS:
        if pat.search(text):
            errors.append(f"{rel}: potential hardcoded secret matching {pat.pattern}")

    tree = ast.parse(text, filename=str(rel))
    is_router = "routers" in fp.parts
    is_service = "services" in fp.parts

    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            span = (node.end_lineno or node.lineno) - node.lineno + 1
            if is_router and span > ROUTER_FUNC_LIMIT:
                errors.append(f"{rel}:{node.name}: {span} lines > {ROUTER_FUNC_LIMIT} router limit")
            if is_service and span > SERVICE_FUNC_LIMIT:
                errors.append(f"{rel}:{node.name}: {span} lines > {SERVICE_FUNC_LIMIT} service limit")

        if isinstance(node, ast.AsyncFunctionDef):
            for child in ast.walk(node):
                if isinstance(child, ast.Call):
                    func = child.func
                    if isinstance(func, ast.Attribute) and isinstance(func.value, ast.Name):
                        if func.value.id in BLOCKING_CALLS or (
                            func.value.id == "time" and func.attr == "sleep"
                        ):
                            errors.append(
                                f"{rel}:{node.name}: blocking IO '{func.value.id}.{func.attr}' in async def"
                            )
    return errors, warnings


def check_frontend_files() -> Tuple[List[str], List[str]]:
    """Audit TypeScript/TSX line limits, large JSON imports in client components, and orphan files."""
    errors: List[str] = []
    warnings: List[str] = []
    if not WEB_SRC.exists():
        return errors, warnings

    ts_files = list(WEB_SRC.rglob("*.ts")) + list(WEB_SRC.rglob("*.tsx"))
    all_contents = {}
    for fp in ts_files:
        text = fp.read_text(encoding="utf-8")
        all_contents[fp] = text
        rel = fp.relative_to(ROOT)
        line_count = len(text.splitlines())

        if line_count > HARD_LINE_LIMIT:
            errors.append(f"{rel}: {line_count} lines > {HARD_LINE_LIMIT} hard limit")
        elif line_count > WARN_LINE_LIMIT:
            warnings.append(f"{rel}: {line_count} lines > {WARN_LINE_LIMIT} split threshold")

        for pat in SECRET_PATTERNS:
            if pat.search(text):
                errors.append(f"{rel}: potential hardcoded secret")

        if SMALL_FONT_RE.search(text):
            errors.append(f"{rel}: typography below 13px floor (remove text-xs / text-[8..12px])")

        if "'use client'" in text or '"use client"' in text:
            for match in JSON_IMPORT_RE.findall(text):
                resolved = (fp.parent / match).resolve()
                if resolved.exists() and resolved.stat().st_size > MAX_CLIENT_JSON_BYTES:
                    errors.append(f"{rel}: client component imports >50KB JSON ({match})")

    # Orphan component scan for features/ and components/
    merged_text = "\n".join(all_contents.values())
    for fp in ts_files:
        if fp.suffix != ".tsx":
            continue
        if "app" in fp.relative_to(WEB_SRC).parts:
            continue
        stem = fp.stem
        if stem == "index":
            continue
        other_usage = any(
            other_fp != fp and stem in content
            for other_fp, content in all_contents.items()
        )
        if not other_usage:
            errors.append(f"{fp.relative_to(ROOT)}: orphan TSX component (never imported)")

    return errors, warnings


def main() -> int:
    errors: List[str] = []
    warnings: List[str] = []

    if BACKEND_APP.exists():
        for py_file in sorted(BACKEND_APP.rglob("*.py")):
            e, w = check_python_file(py_file)
            errors.extend(e)
            warnings.extend(w)

    fe_err, fe_warn = check_frontend_files()
    errors.extend(fe_err)
    warnings.extend(fe_warn)

    print(f"HEALTH_WARNINGS: {len(warnings)}")
    for w in warnings:
        print(f"  WARN: {w}")
    print(f"HEALTH_ERRORS: {len(errors)}")
    for e in errors:
        print(f"  ERROR: {e}")

    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
