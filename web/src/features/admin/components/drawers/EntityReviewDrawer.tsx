"use client";

import { useState } from "react";
import { adminApi } from "@/lib/api/admin";
import type { AdminEntityItem } from "../../types";
import { SlideOverDrawer } from "../common/AdminPrimitives";

export function EntityReviewDrawer({
  entity,
  onClose,
  onMutated,
}: {
  entity: AdminEntityItem | null;
  onClose: () => void;
  onMutated: () => void;
}) {
  const [validation, setValidation] = useState<{ passed: boolean; errors: string[] } | null>(null);
  const [busy, setBusy] = useState(false);

  async function runValidate() {
    if (!entity) return;
    setBusy(true);
    try {
      setValidation(await adminApi.validateEntity(entity.slug));
    } finally {
      setBusy(false);
    }
  }

  async function handlePublish() {
    if (!entity) return;
    setBusy(true);
    try {
      await adminApi.publishEntity(entity.slug);
      onMutated();
      onClose();
    } finally {
      setBusy(false);
    }
  }

  async function handleRollback() {
    if (!entity) return;
    setBusy(true);
    try {
      await adminApi.rollbackEntity(entity.slug);
      onMutated();
      onClose();
    } finally {
      setBusy(false);
    }
  }

  return (
    <SlideOverDrawer
      open={Boolean(entity)}
      title={entity ? `Review Entity — ${entity.slug}` : ""}
      onClose={onClose}
    >
      {entity && (
        <div className="space-y-4 text-sm">
          <div className="rounded-lg bg-slate-800 p-4">
            <div className="text-[13px] text-slate-400">EN Title</div>
            <div className="mt-1 text-base font-semibold">{entity.title_en}</div>
            <div className="mt-3 text-[13px] text-slate-400">ZH Title</div>
            <div className="mt-1 text-base font-semibold">{entity.title_zh}</div>
          </div>

          <div className="rounded-lg bg-slate-800 p-4">
            <div className="text-[13px] text-slate-400">Quick Answer (EN / ZH)</div>
            <p className="mt-1.5 text-[15px] leading-relaxed text-slate-200">{entity.quick_answer_en}</p>
            <p className="mt-2.5 text-[15px] leading-relaxed text-slate-300">{entity.quick_answer_zh}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={runValidate}
              className="rounded-lg border border-slate-700 px-3.5 py-2 text-sm font-medium hover:bg-slate-800"
            >
              Run 6-Gate Validate
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handlePublish}
              className="rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-emerald-500"
            >
              Atomic Publish
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleRollback}
              className="rounded-lg bg-rose-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-rose-600"
            >
              Rollback to Draft
            </button>
          </div>

          {validation && (
            <div
              className={`rounded-lg p-3.5 text-sm ${
                validation.passed ? "bg-emerald-950 text-emerald-200" : "bg-rose-950 text-rose-200"
              }`}
            >
              {validation.passed ? "All Spec 40 content gates passed." : validation.errors.join("; ")}
            </div>
          )}
        </div>
      )}
    </SlideOverDrawer>
  );
}
