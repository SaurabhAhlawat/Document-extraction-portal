"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

interface UploadPanelProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
}

function clampZoom(value: number): number {
  return Math.max(0.5, Math.min(2.5, value));
}

export default function UploadPanel({ file, onFileSelect }: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoom, setZoom] = useState(0.5);

  const canGoPrev = useMemo(() => pageNumber > 1, [pageNumber]);
  const canGoNext = useMemo(
    () => numPages > 0 && pageNumber < numPages,
    [numPages, pageNumber],
  );

  const handleFile = useCallback(
    (f: File) => {
      if (f.type === "application/pdf" || f.name.endsWith(".pdf")) {
        onFileSelect(f);
      } else {
        onFileSelect(null);
        alert("Only PDF files are accepted.");
      }
    },
    [onFileSelect],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (f) handleFile(f);
    },
    [handleFile],
  );

  useEffect(() => {
    setNumPages(0);
    setPageNumber(1);
    setZoom(0.5);
  }, [file]);

  return (
    <div
      className={`retro-crt-panel scanlines relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-sm border-4 border-retro-green-800 bg-white shadow-[4px_4px_0_0_rgba(13,53,24,0.45)] transition-all ${
        isDragOver
          ? "ring-2 ring-retro-green-500 ring-offset-2"
          : ""
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf"
        className="hidden"
        onChange={handleChange}
        data-testid="file-input"
      />

      {!file ? (
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload PDF document"
          className="flex min-h-0 flex-1 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-retro-green-400 bg-retro-green-50/80 p-6 hover:border-retro-green-600 hover:bg-retro-green-100/90"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
        >
          <div className="mb-4 font-mono text-5xl text-retro-green-500 drop-shadow-[2px_2px_0_rgba(13,53,24,0.25)]">
            &#128196;
          </div>
          <div className="text-center">
            <p className="font-mono text-sm font-bold uppercase tracking-[0.2em] text-retro-green-800">
              Drag &amp; drop a PDF here
            </p>
            <p className="mt-2 font-mono text-xs uppercase tracking-widest text-retro-green-500">
              or click to browse
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b-4 border-retro-green-800 bg-retro-green-100 px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="truncate font-mono text-xs font-bold uppercase tracking-wide text-retro-green-900">
                {file.name}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-retro-green-600">
                {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 border-2 border-retro-green-600 bg-white px-1 py-0.5 font-mono text-[10px] font-bold uppercase text-retro-green-800">
                <button
                  type="button"
                  className="px-1 hover:bg-retro-green-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoom((prev) => clampZoom(prev - 0.1));
                  }}
                >
                  −
                </button>
                <span className="min-w-[2.5rem] text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  className="px-1 hover:bg-retro-green-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoom((prev) => clampZoom(prev + 0.1));
                  }}
                >
                  +
                </button>
              </div>
              <button
                type="button"
                className="rounded-sm border-2 border-retro-green-800 bg-white px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-retro-green-800 hover:bg-retro-green-200"
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.click();
                }}
              >
                Replace file
              </button>
            </div>
          </div>

          <div
            className="flex min-h-0 flex-1 justify-center overflow-auto bg-[#0a160c] p-2 md:p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex w-full max-w-full min-w-0 flex-col items-center">
              <Document
                file={file}
                className="flex w-full max-w-full flex-col items-center"
                onLoadSuccess={({ numPages: totalPages }) => {
                  setNumPages(totalPages);
                  setPageNumber(1);
                }}
                loading={
                  <p className="self-center font-mono text-xs uppercase tracking-widest text-retro-green-300">
                    Loading PDF…
                  </p>
                }
              >
                <Page
                  pageNumber={pageNumber}
                  scale={zoom}
                  className="max-w-full shadow-[0_0_0_2px_rgba(195,230,203,0.35)] [&_canvas]:max-w-full"
                />
              </Document>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-center gap-3 border-t-4 border-retro-green-800 bg-retro-green-100 px-2 py-2">
            <button
              type="button"
              disabled={!canGoPrev}
              onClick={(e) => {
                e.stopPropagation();
                setPageNumber((prev) => Math.max(1, prev - 1));
              }}
              className="rounded-sm border-2 border-retro-green-700 bg-white px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-retro-green-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Prev
            </button>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-retro-green-800">
              Page {pageNumber}
              {numPages > 0 ? ` / ${numPages}` : ""}
            </span>
            <button
              type="button"
              disabled={!canGoNext}
              onClick={(e) => {
                e.stopPropagation();
                setPageNumber((prev) =>
                  Math.min(numPages || prev, prev + 1),
                );
              }}
              className="rounded-sm border-2 border-retro-green-700 bg-white px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-retro-green-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
