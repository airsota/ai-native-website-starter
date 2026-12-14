"use client";

import { useState } from "react";
import { executeToolApi, type ToolExecuteResponse } from "@/lib/api/tools";
import { trackEvent } from "@/lib/api/telemetry";
import { useLocale } from "@/lib/i18n";
import { ToolResultView } from "./ToolResultView";

export function ToolForm({ workspaceId }: { workspaceId?: string | null }) {
  const { locale, t } = useLocale();
  const [principal, setPrincipal] = useState(10000);
  const [monthly, setMonthly] = useState(500);
  const [annualReturn, setAnnualReturn] = useState(7);
  const [inflation, setInflation] = useState(2.5);
  const [years, setYears] = useState(20);
  const [currency, setCurrency] = useState<"USD" | "CNY">("USD");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<ToolExecuteResponse | null>(null);

  async function handleRun(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    trackEvent({ event_type: "tool_execute", tool_id: "compound-growth", locale });
    try {
      const res = await executeToolApi(
        "compound-growth",
        {
          initial_principal: principal,
          monthly_contribution: monthly,
          annual_return_pct: annualReturn,
          inflation_pct: inflation,
          years,
          currency,
        },
        workspaceId || undefined
      );
      setOutput(res);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleRun}
        className="grid gap-4 rounded-2xl border border-stone-200 bg-white p-6 sm:grid-cols-3"
      >
        <label className="text-sm font-medium text-stone-700">
          {t("Initial Principal", "初始本金")}
          <input
            type="number"
            value={principal}
            onChange={(e) => setPrincipal(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-base"
          />
        </label>
        <label className="text-sm font-medium text-stone-700">
          {t("Monthly Contribution", "每月定投")}
          <input
            type="number"
            value={monthly}
            onChange={(e) => setMonthly(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-base"
          />
        </label>
        <label className="text-sm font-medium text-stone-700">
          {t("Annual Return (%)", "预期年化收益率 (%)")}
          <input
            type="number"
            step="0.1"
            value={annualReturn}
            onChange={(e) => setAnnualReturn(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-base"
          />
        </label>
        <label className="text-sm font-medium text-stone-700">
          {t("Inflation (%)", "年通胀率 (%)")}
          <input
            type="number"
            step="0.1"
            value={inflation}
            onChange={(e) => setInflation(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-base"
          />
        </label>
        <label className="text-sm font-medium text-stone-700">
          {t("Horizon (Years)", "投资年限")}
          <input
            type="number"
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-base"
          />
        </label>
        <label className="text-sm font-medium text-stone-700">
          {t("Currency", "币种")}
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as "USD" | "CNY")}
            className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-base"
          >
            <option value="USD">USD ($)</option>
            <option value="CNY">CNY (¥)</option>
          </select>
        </label>
        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-amber-700 px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-amber-800 disabled:opacity-50"
          >
            {loading ? t("Calculating...", "计算中...") : t("Run Compound Simulation", "运行复利测算")}
          </button>
        </div>
      </form>

      {output && (
        <ToolResultView
          mode="full_page"
          locale={locale}
          result={output.result as unknown as Record<string, unknown>}
          summaryEn={output.summary_en}
          summaryZh={output.summary_zh}
          recommendedAtoms={output.recommended_atoms}
          proposedMemoryWrites={output.proposed_memory_writes}
          workspaceId={workspaceId}
        />
      )}
    </div>
  );
}
