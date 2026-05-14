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

export interface FileState {
  id: string;
  file: File;
  state: "idle" | "loading" | "error" | "success";
  approach?: Approach | null;
  result: unknown | null;
  error?: string | null;
}

const MIN_LEFT_PCT = 22;
const MAX_LEFT_PCT = 82;

export default function Home() {
  const [files, setFiles] = useState<FileState[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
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
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const autoFile = params.get("autoFile");
    if (autoFile) {
      fetch(autoFile)
        .then((res) => res.blob())
        .then((blob) => {
          const f = new File([blob], "auto-upload.pdf", {
            type: "application/pdf",
          });
          handleFileSelect(f);
        })
        .catch((e) => console.error("autoFile fetch failed", e));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      if (!activeFileId) return;

      const currentFile = files.find((f) => f.id === activeFileId);
      if (!currentFile) return;

      setFiles((prev) =>
        prev.map((f) =>
          f.id === activeFileId
            ? {
                ...f,
                state: "loading" as const,
                approach,
                error: null,
                result: null,
              }
            : f,
        ),
      );

      try {
        const formData = new FormData();
        formData.append("file", currentFile.file);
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
        setFiles((prev) =>
          prev.map((f) =>
            f.id === activeFileId
              ? { ...f, state: "success" as const, result: json }
              : f,
          ),
        );
      } catch (err) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === activeFileId
              ? {
                  ...f,
                  state: "error" as const,
                  error:
                    err instanceof Error
                      ? err.message
                      : "An unknown error occurred",
                }
              : f,
          ),
        );
      }
    },
    [activeFileId, files],
  );

  const activeFile = files.find((f) => f.id === activeFileId);

  const handleFileSelect = useCallback((file: File | null) => {
    if (file) {
      const newFileState: FileState = {
        id: crypto.randomUUID(),
        file,
        state: "idle",
        result: null,
        error: null,
      };
      setFiles((prev) => [...prev, newFileState]);
      setActiveFileId(newFileState.id);
    }
  }, []);

  return (
    <div className="flex min-h-[100dvh] w-full max-w-full flex-col md:h-[100dvh] md:max-h-[100dvh] md:overflow-hidden">
      <Header />
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-3 md:overflow-hidden md:px-6 md:py-4">
        <div
          ref={splitContainerRef}
          className="flex min-h-0 w-full min-w-0 flex-1 flex-col gap-4 md:flex-row md:gap-0"
        >
          <section
            className="flex min-h-0 min-w-0 flex-col gap-3 md:min-w-[12rem] md:max-w-[min(82%,100%)] md:flex-none"
            style={isWideLayout ? { width: `${leftPanelPercent}%` } : undefined}
          >
            <div className="shrink-0">
              <AnalysisToolbar
                onRunBase={() => handleProcess("base")}
                onRunBest={() => handleProcess("best")}
                runDisabled={!activeFile}
                loadingBase={
                  activeFile?.state === "loading" &&
                  activeFile?.approach === "base"
                }
                loadingBest={
                  activeFile?.state === "loading" &&
                  activeFile?.approach === "best"
                }
              />
            </div>
            <UploadPanel
              file={activeFile?.file ?? null}
              onFileSelect={handleFileSelect}
            />
            <input
              id="auto-file-input"
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                if (f) handleFileSelect(f);
              }}
            />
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

          <section className="flex min-h-0 min-w-0 flex-1 flex-col md:min-w-[12rem]">
            <InspectorPanel
              data={activeFile?.result ?? null}
              error={activeFile?.error ?? null}
            />
          </section>
        </div>
      </main>
    </div>
  );
}
