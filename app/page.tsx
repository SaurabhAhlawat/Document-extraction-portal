"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import Header from "@/components/Header";
import AnalysisToolbar from "@/components/AnalysisToolbar";
import InspectorPanel from "@/components/InspectorPanel";

const UploadPanel = dynamic(() => import("@/components/UploadPanel"), {
  ssr: false,
  loading: () => (
    <div className="retro-crt-panel flex min-h-0 flex-1 items-center justify-center rounded-sm border-4 border-retro-green-800 bg-retro-green-50 font-mono text-xs font-bold uppercase tracking-widest text-retro-green-600">
      Loading viewer…
    </div>
  ),
});

type Approach = "base" | "best";

const MIN_LEFT_PCT = 22;
const MAX_LEFT_PCT = 82;

export default function Home() {
  // Placeholder state for KAN-5 Document Queue Component
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [queueList, setQueueList] = useState<File[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [loadingApproach, setLoadingApproach] = useState<Approach | null>(null);
  const [result, setResult] = useState<unknown | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [leftPanelPercent, setLeftPanelPercent] = useState(62);
  const [isWideLayout, setIsWideLayout] = useState(false);
  const splitContainerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsWideLayout(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!draggingRef.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const pct = (x / rect.width) * 100;
      setLeftPanelPercent(Math.min(MAX_LEFT_PCT, Math.max(MIN_LEFT_PCT, pct)));
    };
    const onUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      document.body.style.removeProperty("cursor");
      document.body.style.removeProperty("user-select");
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    draggingRef.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, []);

  const handleProcess = useCallback(
    async (approach: Approach) => {
      if (!file) return;

      setLoadingApproach(approach);
      setError(null);
      setResult(null);

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("approach", approach);

        const res = await fetch("/api/process", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Request failed (${res.status})`);
        }

        const json = await res.json();
        setResult(json);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "An unknown error occurred",
        );
      } finally {
        setLoadingApproach(null);
      }
    },
    [file],
  );

  return (
    <div className="flex min-h-[100dvh] w-full max-w-full flex-col md:h-[100dvh] md:max-h-[100dvh] md:overflow-hidden">
      <Header />
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-3 md:overflow-hidden md:px-6 md:py-4">
        <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col gap-4 md:flex-row md:gap-0">
          <section
            data-testid="queue-panel"
            className="flex min-h-0 min-w-0 flex-col gap-3 md:w-64 md:shrink-0 md:flex-none"
          >
            <div className="retro-crt-panel flex min-h-0 flex-1 flex-col items-center justify-center rounded-sm border-4 border-retro-green-800 bg-retro-green-50 p-4">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-retro-green-600">
                Queue
              </p>
              <p className="mt-2 font-mono text-xs text-retro-green-800">
                {queueList.length === 0
                  ? "No documents queued."
                  : `${queueList.length} document(s) queued.`}
              </p>
            </div>
          </section>

          <div
            ref={splitContainerRef}
            className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 md:flex-row md:gap-0"
          >
            <section
              data-testid="viewer-panel"
              className="flex min-h-0 min-w-0 flex-col gap-3 md:min-w-[12rem] md:max-w-[min(82%,100%)] md:flex-none"
              style={
                isWideLayout ? { width: `${leftPanelPercent}%` } : undefined
              }
            >
              <div className="shrink-0">
                <AnalysisToolbar
                  onRunBase={() => handleProcess("base")}
                  onRunBest={() => handleProcess("best")}
                  runDisabled={!file}
                  loadingBase={loadingApproach === "base"}
                  loadingBest={loadingApproach === "best"}
                />
              </div>
              <UploadPanel file={file} onFileSelect={setFile} />
            </section>

            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize panels"
              className="hidden shrink-0 cursor-col-resize md:mx-1 md:block md:w-2 md:self-stretch"
              onMouseDown={handleResizeStart}
            >
              <div className="mx-auto h-full w-1 rounded-sm border border-retro-green-600 bg-retro-green-500 hover:bg-retro-green-400 active:bg-retro-green-600" />
            </div>

            <section
              data-testid="results-panel"
              className="flex min-h-0 min-w-0 flex-1 flex-col md:min-w-[12rem]"
            >
              <InspectorPanel data={result} error={error} />
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
