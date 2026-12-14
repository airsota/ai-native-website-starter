"use client";

import { X } from "lucide-react";
import { ToolResultView } from "@/features/tools/compound-growth/ToolResultView";
import type { StagePayload } from "@/lib/api/workbench";
import type { Locale } from "@/lib/siteConfig";

interface WorkbenchStageProps {
  stage: StagePayload | null;
  stageMode: "side" | "overlay";
  locale: Locale;
  workspaceId: string;
  onClose: () => void;
  onMemorySaved: () => void;
}

export function WorkbenchStage({
  stage,
  stageMode,
  locale,
  workspaceId,
  onClose,
  onMemorySaved,
}: WorkbenchStageProps) {
  if (!stage && stageMode === "overlay") return null;

  return (
    <aside className="fixed inset-0 z-40 flex flex-col bg-stone-50 p-4 lg:static lg:z-auto lg:w-[420px] lg:shrink-0 lg:border-l lg:border-stone-200">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-stone-900">
          {locale === "zh" ? "工具结果舞台" : "Tool Stage"}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-200"
          aria-label="Close stage"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {stage ? (
        <div className="flex-1 overflow-y-auto">
          <ToolResultView
            mode="stage_panel"
            locale={locale}
            result={stage.result}
            summaryEn={stage.summary_en}
            summaryZh={stage.summary_zh}
            recommendedAtoms={stage.recommended_atoms}
            proposedMemoryWrites={stage.proposed_memory_writes}
            workspaceId={workspaceId}
            onMemorySaved={onMemorySaved}
          />
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500">
          {locale === "zh"
            ? "在左侧对话中输入参数或问题，工具可视化结果将在此处渲染。"
            : "Ask a question or run a simulation in chat to render interactive results here."}
        </div>
      )}
    </aside>
  );
}
