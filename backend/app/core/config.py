"""Application settings loaded from site.config.json and environment variables."""

from __future__ import annotations

import json
import os
import secrets
from functools import lru_cache
from pathlib import Path
from typing import Any, Dict, List

DEFAULT_ROOT = Path(__file__).resolve().parents[3]


class Settings:
    """Immutable runtime settings resolved from site.config.json and env."""

    def __init__(self) -> None:
        self.app_env: str = os.getenv("APP_ENV", "dev").strip().lower()
        self.root_dir: Path = Path(os.getenv("SITE_ROOT_DIR", str(DEFAULT_ROOT))).resolve()
        cfg_path = Path(
            os.getenv("SITE_CONFIG_PATH", str(self.root_dir / "site.config.json"))
        ).resolve()
        self.site_config: Dict[str, Any] = json.loads(cfg_path.read_text(encoding="utf-8"))
        self.site_id: str = self.site_config["site_id"]

        raw_secret = os.getenv("JWT_SECRET", "").strip()
        if raw_secret:
            self.jwt_secret: str = raw_secret
        elif self.app_env == "dev":
            # Ephemeral per-process secret in dev only; never hardcode fallback strings.
            self.jwt_secret = secrets.token_urlsafe(32)
        else:
            raise RuntimeError("JWT_SECRET must be set when APP_ENV != 'dev'")

        self.db_path: Path = Path(
            os.getenv("SITE_DB_PATH", str(self.root_dir / "memory" / f"{self.site_id}.db"))
        ).resolve()
        self.google_client_id: str = os.getenv("GOOGLE_CLIENT_ID", "").strip()
        self.google_client_secret: str = os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
        self.google_redirect_uri: str = os.getenv(
            "GOOGLE_REDIRECT_URI",
            f"http://127.0.0.1:{self.site_config['ports']['backend']}/api/auth/google/callback",
        ).strip()
        self.frontend_url: str = os.getenv(
            "NEXT_PUBLIC_SITE_URL",
            f"http://127.0.0.1:{self.site_config['ports']['frontend']}",
        ).strip()

        raw_admins = os.getenv("ADMIN_EMAILS", "")
        self.admin_emails: List[str] = [
            e.strip().lower() for e in raw_admins.split(",") if e.strip()
        ]
        self.adsense_client: str = os.getenv("NEXT_PUBLIC_ADSENSE_CLIENT", "").strip()
        self.indexnow_key: str = os.getenv("INDEXNOW_KEY", "").strip()
        self.snapshot_path: Path = Path(
            os.getenv(
                "ANALYTICS_SNAPSHOT_PATH",
                str(self.root_dir / "data_snapshots" / "gsc_ga4_latest.json"),
            )
        ).resolve()
        self.cookie_name: str = f"{self.site_id}_session"
        self.enable_dev_admin_login: bool = (self.app_env == "dev") and (
            os.getenv("ENABLE_DEV_ADMIN_LOGIN", "").strip().lower() == "true"
        )


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
