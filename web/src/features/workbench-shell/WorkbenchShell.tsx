"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Command } from "lucide-react";
import { apiRequest } from "@/lib/api/client";
import {
  fetchWorkbenchBootstrap,
  postWorkbenchTurn,
  type StagePayload,
} from "@/lib/api/workbench";
import { useLocale } from "@/lib/i18n";
import { SITE_CONFIG } from "@/lib/siteConfig";
import type { MemoryDomainSummary } from "@/features/domain-memory/MemoryOverviewPanel";
import { ModuleActionBar } from "./ModuleActionBar";
import { ToolLauncherModal } from "./ToolLauncherModal";
import { WorkbenchChatPanel, type WorkbenchMessageItem } from "./WorkbenchChatPanel";
import { WorkbenchSidebar } from "./WorkbenchSidebar";
import { WorkbenchStage } from "./WorkbenchStage";

export function WorkbenchShell() {
  const { locale, setLocale, t } = useLocale();
  const modules = SITE_CONFIG.workbench.modules;
  const [activeModule, setActiveModule] = useState(modules[0]?.key || "investing");
  const [workspaceId, setWorkspaceId] = useState("guest");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [messages, setMessages] = useState<WorkbenchMessageItem[]>([]);
  const [domains, setDomains] = useState<MemoryDomainSummary[]>([]);
  const [tools, setTools] = useState<Array<{ slug: string; name_en: string; name_zh: string }>>([]);
  const [starters, setStarters] = useState<Array<{ label_en: string; label_zh: string; prompt: string }>>([]);
  const [stage, setStage] = useState<StagePayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);

  const loadBootstrap = useCallback(async (wsId: string, mod: string) => {
    try {
      const data = await fetchWorkbenchBootstrap(wsId, mod);
      setMessages(data.messages || []);
      setDomains(data.memory_overview || []);
      setTools(data.tools || []);
      setStarters(data.starters || []);
    } catch {
      // keep guest fallback
    }
  }, []);

  useEffect(() => {
    apiRequest<{ authenticated: boolean; workspace_id: string | null; user?: { email: string } }>("/api/auth/me")
      .then((res) => {
        const ws = res.authenticated && res.workspace_id ? res.workspace_id : "guest";
        setWorkspaceId(ws);
        setUserEmail(res.user?.email || null);
        loadBootstrap(ws, activeModule);
      })
      .catch(() => loadBootstrap("guest", activeModule));
  }, [activeModule, loadBootstrap]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setLauncherOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function handleSend(text: string) {
    const tempId = `tmp_${Date.now()}`;
    setMessages((prev) => [...prev, { id: tempId, role: "user", content: text }]);
    setLoading(true);
    try {
      const resp = await postWorkbenchTurn({
        workspace_id: workspaceId,
        module: activeModule,
        message: text,
        locale,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: resp.message_id,
          role: "assistant",
          content: locale === "zh" ? resp.answer_zh : resp.answer_en,
          widgets: resp.stage_payload ? [resp.stage_payload] : [],
        },
      ]);
      if (resp.stage_payload) setStage(resp.stage_payload);
    } finally {
      setLoading(false);
    }
  }

  const currentModCfg = modules.find((m) => m.key === activeModule);
  const stageMode = currentModCfg?.stage_mode || "overlay";

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#faf8f5]">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-stone-200 bg-white px-4">
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold text-stone-900">
            {locale === "zh" ? SITE_CONFIG.brand.name_zh : SITE_CONFIG.brand.name_en}
          </span>
          <span className="rounded-full bg-amber-100 px-3 py-0.5 text-[13px] font-medium text-amber-900">
            {workspaceId === "guest" ? t("Guest Demo", "访客演示") : userEmail}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLauncherOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
          >
            <Command className="h-4 w-4" />
            <span>{t("Tools", "工具库")}</span>
          </button>
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "zh" : "en")}
            className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-700"
          >
            {locale === "en" ? "中文" : "EN"}
          </button>
          <Link
            href="/admin"
            className="rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-medium text-white"
          >
            Admin
          </Link>
        </div>
      </header>

      <ModuleActionBar
        modules={modules}
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        locale={locale}
      />

      <div className="flex min-h-0 flex-1">
        <WorkbenchSidebar
          modules={modules}
          activeModule={activeModule}
          onSelectModule={setActiveModule}
          domains={domains}
          locale={locale}
          onPromptDomain={handleSend}
        />
        <WorkbenchChatPanel
          locale={locale}
          messages={messages}
          starters={starters}
          loading={loading}
          onSend={handleSend}
          onOpenStage={setStage}
        />
        <WorkbenchStage
          stage={stage}
          stageMode={stageMode}
          locale={locale}
          workspaceId={workspaceId}
          onClose={() => setStage(null)}
          onMemorySaved={() => loadBootstrap(workspaceId, activeModule)}
        />
      </div>

      <ToolLauncherModal
        open={launcherOpen}
        onClose={() => setLauncherOpen(false)}
        tools={tools}
        locale={locale}
      />
    </div>
  );
}
