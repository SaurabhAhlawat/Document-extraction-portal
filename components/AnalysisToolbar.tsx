"use client";

import { useState } from "react";

type ToolbarTab = "query" | "options";

interface AnalysisToolbarProps {
  onRunBase: () => void;
  onRunBest: () => void;
  runDisabled: boolean;
  loadingBase: boolean;
  loadingBest: boolean;
}

export default function AnalysisToolbar({
  onRunBase,
  onRunBest,
  runDisabled,
  loadingBase,
  loadingBest,
}: AnalysisToolbarProps) {
  const [activeTab, setActiveTab] = useState<ToolbarTab>("query");

  return (
    <div className="retro-toolbar flex flex-wrap items-center gap-2 rounded-sm border-4 border-retro-green-800 bg-retro-green-100 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),4px_4px_0_0_rgba(13,53,24,0.35)]">
      <button
        type="button"
        disabled={runDisabled || loadingBase || loadingBest}
        onClick={onRunBase}
        className={`retro-btn rounded-sm px-3 py-2 font-mono text-xs font-bold uppercase tracking-widest transition-all ${
          loadingBase
            ? "cursor-wait border-2 border-retro-green-600 bg-retro-green-700 text-white"
            : runDisabled || loadingBest
              ? "cursor-not-allowed border-2 border-retro-green-300 bg-retro-green-200 text-retro-green-400"
              : "border-2 border-retro-green-800 bg-retro-green-700 text-white hover:bg-retro-green-800 active:translate-y-px"
        }`}
      >
        {loadingBase ? "Running…" : "Run analysis (base)"}
      </button>
      <button
        type="button"
        disabled={runDisabled || loadingBase || loadingBest}
        onClick={onRunBest}
        className={`retro-btn rounded-sm px-3 py-2 font-mono text-xs font-bold uppercase tracking-widest transition-all ${
          loadingBest
            ? "cursor-wait border-2 border-retro-green-600 bg-retro-green-700 text-white"
            : runDisabled || loadingBase
              ? "cursor-not-allowed border-2 border-retro-green-300 bg-retro-green-200 text-retro-green-400"
              : "border-2 border-retro-green-800 bg-retro-green-700 text-white hover:bg-retro-green-800 active:translate-y-px"
        }`}
      >
        {loadingBest ? "Running…" : "Run analysis (best)"}
      </button>
    </div>
  );
}
