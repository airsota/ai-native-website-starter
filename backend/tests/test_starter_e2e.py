"""End-to-end & security verification suite for AirSOTA Site Starter backend."""

from __future__ import annotations

import os
import tempfile
import unittest
from pathlib import Path

import httpx
from sqlalchemy import select

from app.core import database
from app.core.config import get_settings
from app.core.security import create_jwt_token
from app.models.tables import User, Workspace, WorkspaceMember
from app.services.seeder import run_startup_seed


class StarterE2ETest(unittest.IsolatedAsyncioTestCase):
    """Verify health, security guards, AI-Native triad, telemetry, and 6-tab Admin APIs."""

    async def asyncSetUp(self) -> None:
        self._tmp_dir = tempfile.TemporaryDirectory()
        db_file = str(Path(self._tmp_dir.name) / "test_starter.db")
        os.environ["APP_ENV"] = "dev"
        await database.reset_engine_for_tests(db_file)
        async with database.engine.begin() as conn:
            await conn.run_sync(database.Base.metadata.create_all)
        async with database.AsyncSessionLocal() as db:
            await run_startup_seed(db)

        from app.main import app

        self.app = app
        self.settings = get_settings()
        self.transport = httpx.ASGITransport(app=self.app)
        self.client = httpx.AsyncClient(transport=self.transport, base_url="http://127.0.0.1")

        # Create user A, user B (non-admin), admin user, and test account (@example.com)
        async with database.AsyncSessionLocal() as db:
            u_a = User(id="u_a", email="alice@real.io", google_sub="sub_a", display_name="Alice", role="user")
            u_b = User(id="u_b", email="bob@real.io", google_sub="sub_b", display_name="Bob", role="user")
            u_adm = User(id="u_adm", email="owner@airsota.com", google_sub="sub_adm", display_name="Admin", role="admin")
            u_tst = User(
                id="u_tst",
                email="qa@example.com",
                google_sub="sub_tst",
                display_name="TestBot",
                role="user",
                is_test_account=True,
            )
            db.add_all([u_a, u_b, u_adm, u_tst])
            await db.flush()
            ws_a = Workspace(id="ws_a", owner_user_id="u_a", name="Alice WS")
            ws_b = Workspace(id="ws_b", owner_user_id="u_b", name="Bob WS")
            db.add_all([ws_a, ws_b])
            await db.flush()
            db.add_all([
                WorkspaceMember(workspace_id="ws_a", user_id="u_a", member_role="owner"),
                WorkspaceMember(workspace_id="ws_b", user_id="u_b", member_role="owner"),
            ])
            await db.commit()

        self.cookie_a = {
            self.settings.cookie_name: create_jwt_token({"sub": "u_a", "role": "user"}, self.settings.jwt_secret)
        }
        self.cookie_b = {
            self.settings.cookie_name: create_jwt_token({"sub": "u_b", "role": "user"}, self.settings.jwt_secret)
        }
        self.cookie_admin = {
            self.settings.cookie_name: create_jwt_token({"sub": "u_adm", "role": "admin"}, self.settings.jwt_secret)
        }
        self.cookie_test = {
            self.settings.cookie_name: create_jwt_token({"sub": "u_tst", "role": "user"}, self.settings.jwt_secret)
        }

    async def asyncTearDown(self) -> None:
        await self.client.aclose()
        await database.engine.dispose()
        self._tmp_dir.cleanup()

    async def test_1_healthz_and_wal(self) -> None:
        resp = await self.client.get("/healthz")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertTrue(data["ok"])
        self.assertTrue(data["wal_enabled"])

    async def test_2_content_and_headless_tool(self) -> None:
        atoms = await self.client.get("/api/public/content/atoms")
        self.assertEqual(atoms.status_code, 200)
        self.assertGreaterEqual(atoms.json()["count"], 4)

        tools = await self.client.get("/api/public/tools")
        self.assertEqual(tools.status_code, 200)
        self.assertEqual(tools.json()["tools"][0]["slug"], "compound-growth")
        self.assertTrue(tools.json()["llm_definitions"])

        exec_resp = await self.client.post(
            "/api/public/tools/compound-growth/execute",
            json={"inputs": {"initial_principal": 10000, "monthly_contribution": 500, "years": 10}},
        )
        self.assertEqual(exec_resp.status_code, 200)
        res_data = exec_resp.json()
        self.assertGreater(res_data["result"]["final_nominal_balance"], 100000)
        self.assertTrue(res_data["proposed_memory_writes"])

    async def test_3_public_assistant_zero_hallucination(self) -> None:
        resp = await self.client.post(
            "/api/public/assistant/turn",
            json={"messages": [{"role": "user", "content": "How does compound interest work?"}], "locale": "en"},
        )
        self.assertEqual(resp.status_code, 200)
        body = resp.json()
        self.assertTrue(body["widgets"])
        urls = [w["click_through_url"] for w in body["widgets"]]
        self.assertTrue(any(u.startswith("/atoms/") or u.startswith("/tools/") for u in urls))

    async def test_4_security_auth_rbac_and_idor(self) -> None:
        # Unauthenticated memory & admin -> 401
        self.assertEqual((await self.client.get("/api/memory/overview?workspace_id=ws_a")).status_code, 401)
        self.assertEqual((await self.client.get("/api/admin/overview")).status_code, 401)
        # Dev admin login fails closed (404) when ENABLE_DEV_ADMIN_LOGIN is unset
        self.assertEqual((await self.client.post("/api/auth/dev-admin-login")).status_code, 404)
        # Non-admin user -> 403 on admin
        self.assertEqual(
            (await self.client.get("/api/admin/overview", cookies=self.cookie_a)).status_code, 403
        )
        # User B accessing User A's workspace -> 403 IDOR block
        self.assertEqual(
            (await self.client.get("/api/memory/overview?workspace_id=ws_a", cookies=self.cookie_b)).status_code,
            403,
        )
        self.assertEqual(
            (
                await self.client.post(
                    "/api/workbench/chat/turn",
                    cookies=self.cookie_b,
                    json={"workspace_id": "ws_a", "module": "investing", "message": "hello"},
                )
            ).status_code,
            403,
        )

    async def test_5_memory_prefill_and_workbench_flow(self) -> None:
        ov1 = await self.client.get("/api/memory/overview?workspace_id=ws_a", cookies=self.cookie_a)
        self.assertEqual(ov1.status_code, 200)
        self.assertTrue(all(d["is_empty"] for d in ov1.json()["domains"]))

        upsert = await self.client.post(
            "/api/memory/facts/batch",
            cookies=self.cookie_a,
            json={
                "workspace_id": "ws_a",
                "facts": [
                    {
                        "domain_key": "portfolio_assets",
                        "fact_key": "liquid_cash_reserve",
                        "value_json": {"amount": 50000},
                        "summary_en": "$50,000 starting capital",
                        "summary_zh": "初始本金 $50,000",
                        "source_type": "manual",
                        "source_ref": "user_form",
                    }
                ],
            },
        )
        self.assertEqual(upsert.status_code, 200)
        self.assertEqual(upsert.json()["saved_count"], 1)

        turn = await self.client.post(
            "/api/workbench/chat/turn",
            cookies=self.cookie_a,
            json={"workspace_id": "ws_a", "module": "investing", "message": "Simulate 15 years at 8%"},
        )
        self.assertEqual(turn.status_code, 200)
        t_data = turn.json()
        self.assertIsNotNone(t_data["stage_payload"])
        # Prefilled from Domain Memory ($50,000)!
        self.assertEqual(t_data["stage_payload"]["inputs_used"]["initial_principal"], 50000.0)
        self.assertEqual(t_data["stage_payload"]["inputs_used"]["years"], 15)
        self.assertTrue(t_data["stage_payload"]["proposed_memory_writes"])

    async def test_6_telemetry_excludes_admin_and_test(self) -> None:
        # Anonymous real PV -> counted
        await self.client.post(
            "/api/public/telemetry/event",
            json={"event_type": "view_page", "path": "/atoms/compound-interest", "dwell_seconds": 45},
        )
        # Test account (@example.com) PV -> marked is_admin=1, excluded from overview
        await self.client.post(
            "/api/public/telemetry/event",
            cookies=self.cookie_test,
            json={"event_type": "view_page", "path": "/atoms/compound-interest", "dwell_seconds": 999},
        )
        # Admin user PV -> marked is_admin=1, excluded from overview
        await self.client.post(
            "/api/public/telemetry/event",
            cookies=self.cookie_admin,
            json={"event_type": "view_page", "path": "/admin", "dwell_seconds": 500},
        )
        ov = await self.client.get("/api/admin/overview?days=28", cookies=self.cookie_admin)
        self.assertEqual(ov.status_code, 200)
        self.assertEqual(ov.json()["page_views"], 1)
        self.assertEqual(ov.json()["avg_dwell_seconds"], 45.0)

    async def test_7_all_6_admin_tabs_and_audit_logs(self) -> None:
        # Tab 1: Overview & System Health
        self.assertEqual((await self.client.get("/api/admin/system-health", cookies=self.cookie_admin)).status_code, 200)
        self.assertEqual((await self.client.get("/api/admin/external-snapshot", cookies=self.cookie_admin)).status_code, 200)

        # Tab 2: Users & 360 Journey & Role change
        users = await self.client.get("/api/admin/users?hide_test=true", cookies=self.cookie_admin)
        self.assertEqual(users.status_code, 200)
        emails = [u["email"] for u in users.json()["users"]]
        self.assertNotIn("qa@example.com", emails)
        self.assertEqual((await self.client.get("/api/admin/users/u_a/journey", cookies=self.cookie_admin)).status_code, 200)
        self.assertEqual(
            (await self.client.patch("/api/admin/users/u_b/role", cookies=self.cookie_admin, json={"role": "editor"})).status_code,
            200,
        )

        # Tab 3: Content Engine validate, publish/rollback, graph health
        val = await self.client.post("/api/admin/entities/compound-interest/validate", cookies=self.cookie_admin)
        self.assertTrue(val.json()["passed"])
        self.assertEqual((await self.client.get("/api/admin/graph/health", cookies=self.cookie_admin)).status_code, 200)
        rb = await self.client.post("/api/admin/entities/emergency-fund/rollback", cookies=self.cookie_admin)
        self.assertTrue(rb.json()["rolled_back"])
        pub = await self.client.post("/api/admin/entities/emergency-fund/publish", cookies=self.cookie_admin)
        self.assertTrue(pub.json()["published"])

        # Tab 4: AI & Memory Diagnostics
        self.assertEqual((await self.client.get("/api/admin/ai/assistant-funnel", cookies=self.cookie_admin)).status_code, 200)
        self.assertEqual((await self.client.get("/api/admin/ai/workbench-tools", cookies=self.cookie_admin)).status_code, 200)
        self.assertEqual((await self.client.get("/api/admin/ai/memory-coverage", cookies=self.cookie_admin)).status_code, 200)

        # Tab 5: SEO & AdSense
        self.assertEqual((await self.client.get("/api/admin/seo/health", cookies=self.cookie_admin)).status_code, 200)
        self.assertEqual((await self.client.get("/api/admin/seo/adsense-status", cookies=self.cookie_admin)).status_code, 200)
        push = await self.client.post(
            "/api/admin/seo/indexnow/push",
            cookies=self.cookie_admin,
            json={"urls": ["https://starter.airsota.com/atoms/compound-interest"]},
        )
        self.assertEqual(push.status_code, 200)

        # Tab 6: Feature Flags & Audit Logs
        flags = await self.client.get("/api/admin/system/flags", cookies=self.cookie_admin)
        self.assertEqual(flags.status_code, 200)
        self.assertGreaterEqual(len(flags.json()["flags"]), 3)
        upd = await self.client.put(
            "/api/admin/system/flags/adsense_enabled",
            cookies=self.cookie_admin,
            json={"enabled": True},
        )
        self.assertTrue(upd.json()["enabled"])
        logs = await self.client.get("/api/admin/system/audit-logs?limit=20", cookies=self.cookie_admin)
        self.assertEqual(logs.status_code, 200)
        actions = {l["action"] for l in logs.json()["logs"]}
        self.assertTrue({"role_change", "rollback", "publish", "indexnow_push", "flag_update"}.issubset(actions))
