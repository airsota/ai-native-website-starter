"use client";

import { useState } from "react";
import type { AdminTabKey } from "../types";
import { AdminAuthGuard } from "./AdminAuthGuard";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";
import { AiMemoryDiagTab } from "./tabs/AiMemoryDiagTab";
import { ContentEngineTab } from "./tabs/ContentEngineTab";
import { OverviewGrowthTab } from "./tabs/OverviewGrowthTab";
import { SeoAdsenseTab } from "./tabs/SeoAdsenseTab";
import { SystemAuditTab } from "./tabs/SystemAuditTab";
import { UsersGovernanceTab } from "./tabs/UsersGovernanceTab";

export function AdminShell() {
  const [activeTab, setActiveTab] = useState<AdminTabKey>("overview");

  return (
    <AdminAuthGuard>
      {(adminEmail) => (
        <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
          <AdminHeader adminEmail={adminEmail} />
          <div className="flex flex-1">
            <AdminSidebar activeTab={activeTab} onSelect={setActiveTab} />
            <main className="flex-1 p-6">
              {activeTab === "overview" && <OverviewGrowthTab />}
              {activeTab === "users" && <UsersGovernanceTab />}
              {activeTab === "content" && <ContentEngineTab />}
              {activeTab === "ai_memory" && <AiMemoryDiagTab />}
              {activeTab === "seo_adsense" && <SeoAdsenseTab />}
              {activeTab === "system_audit" && <SystemAuditTab />}
            </main>
          </div>
        </div>
      )}
    </AdminAuthGuard>
  );
}
