"use client";

import { useCallback, useMemo, useState } from "react";

interface JsonViewerProps {
  data: unknown | null;
  error: string | null;
}

function buildPayload(data: unknown | null, error: string | null): {
  text: string;
  filename: string;
  canExport: boolean;
} {
  if (error) {
    return {
      text: JSON.stringify({ error }, null, 2),
      filename: "atlas-error.json",
      canExport: true,
    };
  }
  if (data !== null && data !== undefined) {
    return {
      text: JSON.stringify(data, null, 2),
      filename: "atlas-result.json",
      canExport: true,
    };
  }
  return { text: "", filename: "atlas-result.json", canExport: false };
}

export default function JsonViewer({ data, error }: JsonViewerProps) {
  const [copyHint, setCopyHint] = useState<string | null>(null);

  const { text, filename, canExport } = useMemo(
    () => buildPayload(data, error),
    [data, error],
  );

  const handleCopy = useCallback(async () => {
    if (!canExport && !error) return;
    const toCopy = error ? error : text;
    try {
      await navigator.clipboard.writeText(toCopy);
      setCopyHint("Copied");
      window.setTimeout(() => setCopyHint(null), 2000);
    } catch {
      setCopyHint("Failed");
      window.setTimeout(() => setCopyHint(null), 2000);
    }
  }, [canExport, error, text]);

  const handleDownload = useCallback(() => {
    if (!canExport) return;
    const blob = new Blob([text], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    a.click();
    URL.revokeObjectURL(url);
  }, [canExport, text, filename]);

  if (error) {
    return (
      <div className="flex h-full min-h-0 min-w-0 flex-col gap-2">
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-sm border-2 border-retro-green-700 bg-white px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-retro-green-800 hover:bg-retro-green-100"
          >
            {copyHint ?? "Copy"}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="rounded-sm border-2 border-retro-green-700 bg-retro-green-700 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white hover:bg-retro-green-800"
          >
            Download .json
          </button>
        </div>
        <div className="flex min-h-[200px] flex-1 items-center justify-center rounded-lg border-2 border-red-300 bg-red-50 p-6">
          <p className="font-mono text-sm text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex h-full min-h-0 flex-col gap-2">
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            disabled
            className="cursor-not-allowed rounded-sm border-2 border-retro-green-300 bg-retro-green-100 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-retro-green-400"
          >
            Copy
          </button>
          <button
            type="button"
            disabled
            className="cursor-not-allowed rounded-sm border-2 border-retro-green-300 bg-retro-green-100 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-retro-green-400"
          >
            Download .json
          </button>
        </div>
        <div className="flex min-h-[200px] flex-1 items-center justify-center rounded-lg border-2 border-retro-green-200 bg-white p-6">
          <p className="font-mono text-sm text-retro-green-400">
            Upload and process a document to see results
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col gap-2">
      <div className="flex shrink-0 flex-wrap gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="rounded-sm border-2 border-retro-green-700 bg-white px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-retro-green-800 hover:bg-retro-green-100"
        >
          {copyHint ?? "Copy"}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="rounded-sm border-2 border-retro-green-700 bg-retro-green-700 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white hover:bg-retro-green-800"
        >
          Download .json
        </button>
      </div>
      <div className="scanlines min-h-0 flex-1 overflow-auto rounded-lg border-2 border-retro-green-300 bg-retro-green-50 p-4">
        <pre className="font-mono text-sm leading-relaxed text-retro-green-800 whitespace-pre-wrap break-words">
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    </div>
  );
}
