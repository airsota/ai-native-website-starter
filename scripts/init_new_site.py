#!/usr/bin/env python3
"""Initialize a new AirSOTA AI-Native site from site-starter template."""

from __future__ import annotations

import argparse
import json
import shutil
import sys
from pathlib import Path

TEMPLATE_ROOT = Path(__file__).resolve().parents[1]
IGNORE_NAMES = {
    ".git",
    "node_modules",
    ".next",
    "__pycache__",
    ".pytest_cache",
    "backups",
    "cache",
    ".env",
}


def render_template(src: Path, dst: Path, vars_map: dict) -> None:
    text = src.read_text(encoding="utf-8")
    for k, v in vars_map.items():
        text = text.replace(f"{{{{{k}}}}}", str(v))
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(text, encoding="utf-8")


def ignore_filter(_dir: str, names: list[str]) -> set[str]:
    ignored = {n for n in names if n in IGNORE_NAMES or n.endswith(".db") or n.endswith(".db-wal")}
    return ignored


def main() -> int:
    parser = argparse.ArgumentParser(description="Scaffold a new site from site-starter.")
    parser.add_argument("--config", required=True, help="Path to target site.config.json")
    parser.add_argument("--target", required=True, help="Destination repository directory")
    parser.add_argument("--dry-run", action="store_true", help="Validate config and print plan only")
    args = parser.parse_args()

    cfg_path = Path(args.config).resolve()
    target_dir = Path(args.target).resolve()
    if not cfg_path.exists():
        print(f"ERROR: config file not found: {cfg_path}")
        return 1

    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    for key in ("site_id", "domain", "ports", "brand"):
        if key not in cfg:
            print(f"ERROR: site.config.json missing required key '{key}'")
            return 1

    vars_map = {
        "SITE_ID": cfg["site_id"],
        "DOMAIN": cfg["domain"],
        "FRONTEND_PORT": cfg["ports"]["frontend"],
        "BACKEND_PORT": cfg["ports"]["backend"],
        "SITE_DIR": str(target_dir),
    }

    if args.dry_run:
        print(f"DRY_RUN_OK: {cfg['site_id']} ({cfg['domain']}) -> {target_dir}")
        print(f"  Ports: frontend={vars_map['FRONTEND_PORT']}, backend={vars_map['BACKEND_PORT']}")
        return 0

    if target_dir.exists() and any(p.name != ".git" for p in target_dir.iterdir()):
        print(f"ERROR: target directory {target_dir} is not empty (excluding .git)")
        return 1

    shutil.copytree(TEMPLATE_ROOT, target_dir, ignore=ignore_filter, dirs_exist_ok=True)
    cfg_text = json.dumps(cfg, ensure_ascii=False, indent=2)
    (target_dir / "site.config.json").write_text(cfg_text, encoding="utf-8")
    (target_dir / "web" / "src" / "lib" / "site.config.json").write_text(cfg_text, encoding="utf-8")

    nginx_tpl = TEMPLATE_ROOT / "deploy" / "nginx" / "site.conf.template"
    pm2_tpl = TEMPLATE_ROOT / "deploy" / "ecosystem.config.js.template"
    render_template(nginx_tpl, target_dir / "deploy" / "nginx" / f"{cfg['domain']}.conf", vars_map)
    render_template(pm2_tpl, target_dir / "deploy" / "ecosystem.config.js", vars_map)

    print(f"SITE_INITIALIZED: {target_dir}")
    print("Next 5-Step Onboarding Checklist:")
    print(f"  1. Create Google OAuth Client ID -> redirect URI https://{cfg['domain']}/api/auth/google/callback")
    print(f"  2. Create GA4 Property/Stream & add '{cfg['domain']}' to ~/.secrets/analytics_sites.json")
    print(f"  3. Verify GSC URL-prefix https://{cfg['domain']}/ & generate IndexNow key in web/public/")
    print(f"  4. Symlink deploy/nginx/{cfg['domain']}.conf -> /etc/nginx/sites-enabled/ & run certbot --nginx")
    print(f"  5. Register {target_dir}/memory/*.db in your offsite backup cron & run compile_taxonomy.py --strict")
    return 0


if __name__ == "__main__":
    sys.exit(main())
