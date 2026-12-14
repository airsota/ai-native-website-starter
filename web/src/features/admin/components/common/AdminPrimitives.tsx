"use client";

import { X } from "lucide-react";
import React from "react";

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="text-[13px] font-medium uppercase tracking-wider text-slate-400">{label}</div>
      <div className="mt-1.5 text-3xl font-bold text-slate-100">{value}</div>
      {hint && <div className="mt-1.5 text-sm text-slate-400">{hint}</div>}
    </div>
  );
}

export function SlideOverDrawer({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60">
      <div className="flex h-full w-full max-w-xl flex-col border-l border-slate-800 bg-slate-900 p-6 text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button type="button" onClick={onClose} className="rounded p-1.5 hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
