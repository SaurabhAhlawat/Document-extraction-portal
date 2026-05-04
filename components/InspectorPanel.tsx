"use client";

import { useMemo, useState } from "react";
import JsonViewer from "@/components/JsonViewer";

interface InspectorPanelProps {
  data: unknown | null;
  error: string | null;
}

type InspectorTab = "fields" | "result";

type RenderMode = "best" | "base";
type ConfidenceTone = "high" | "medium" | "low" | "unknown";

interface ExtractedField {
  name: string;
  content: string;
  confidence?: number;
  geometry?: number[];
  selectionState?: "selected" | "unselected";
}

interface BaseFieldMatcher {
  name: string;
  patterns: string[];
}

const BASE_FIELD_MATCHERS: BaseFieldMatcher[] = [
  { name: "Name", patterns: ["Name Gopal - Krishna", "Name"] },
  { name: "Address", patterns: ["Address 123, MAIN", "Address"] },
  {
    name: "Patient's last name",
    patterns: ["Patient's last name (As per OHIP Card)"],
  },
  {
    name: "Patient's first and middle name",
    patterns: ["Patient's first and middle name (As per OHIP Card)"],
  },
  { name: "Third Party/Uninsured", patterns: ["Third Party/Uninsured"] },
  { name: "OHIP/Insured", patterns: ["OHIP/Insured"] },
  { name: "WSIB", patterns: ["WSIB"] },
  { name: "HbA1C", patterns: ["HbA1C"] },
  { name: "ALT", patterns: ["ALT"] },
  {
    name: "Immune Status",
    patterns: ["Immune Status / Previous Exposure", "Immune Status"],
  },
  { name: "Rubella", patterns: ["Rubella"] },
  {
    name: "Uninsured",
    patterns: [
      "Uninsured - Screening: Patient responsible for payment",
      "Uninsured - Patient responsible for payment",
      "Uninsured",
    ],
  },
  { name: "Sex_M", patterns: ["\nM\n", " M "] },
  { name: "Sex_F", patterns: ["F 20010120", "\nF\n"] },
];

function asObject(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : null;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function asString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" ? value : null;
}

function pickFirstNonEmpty(values: Array<string | null>): string | null {
  for (const value of values) {
    if (value && value.trim().length > 0) {
      return value.trim();
    }
  }

  return null;
}

function isDefined<T>(value: T | null): value is T {
  return value !== null;
}

function getPolygon(boundingRegionsValue: unknown): number[] | undefined {
  const firstRegion = asObject(asArray(boundingRegionsValue)[0]);
  if (!firstRegion) return undefined;

  const polygon = asArray(firstRegion.polygon)
    .map((item) => asNumber(item))
    .filter((item): item is number => item !== null);

  return polygon.length > 0 ? polygon : undefined;
}

function toSelectionState(
  valueSelectionMark: string | null,
  content: string | null,
): "selected" | "unselected" | undefined {
  if (valueSelectionMark === "selected" || valueSelectionMark === "unselected") {
    return valueSelectionMark;
  }

  if (content === ":selected:") return "selected";
  if (content === ":unselected:") return "unselected";
  return undefined;
}

function extractBestFields(data: unknown): ExtractedField[] {
  const dataObject = asObject(data);
  if (!dataObject) return [];

  const firstDocument = asObject(asArray(dataObject.documents)[0]);
  const fieldsObject = asObject(firstDocument?.fields);
  if (!fieldsObject) return [];

  return Object.entries(fieldsObject)
    .map<ExtractedField | null>(([name, fieldValue]) => {
      const field = asObject(fieldValue);
      if (!field) return null;

      const type = asString(field.type);
      const confidence = asNumber(field.confidence) ?? undefined;
      const rawContent = asString(field.content);
      const selectionState = toSelectionState(
        asString(field.valueSelectionMark),
        rawContent,
      );

      const extractedContent =
        type === "selectionMark"
          ? selectionState === "selected"
            ? "✓ Selected"
            : selectionState === "unselected"
              ? "✗ Unselected"
              : pickFirstNonEmpty([rawContent])
          : pickFirstNonEmpty([
              asString(field.valueString),
              asString(field.valueDate),
              asString(field.valuePhoneNumber),
              rawContent,
            ]);

      if (!extractedContent) {
        return null;
      }

      return {
        name,
        content: extractedContent,
        confidence,
        geometry: getPolygon(field.boundingRegions),
        selectionState,
      };
    })
    .filter(isDefined);
}

function extractBaseFields(data: unknown): ExtractedField[] {
  const dataObject = asObject(data);
  if (!dataObject) return [];

  const paragraphs = asArray(dataObject.paragraphs)
    .map((item) => asObject(item))
    .filter((item): item is Record<string, unknown> => item !== null);

  if (paragraphs.length === 0) return [];

  const usedParagraphContents = new Set<string>();

  return BASE_FIELD_MATCHERS.map<ExtractedField | null>((matcher) => {
    const match = paragraphs.find((paragraph) => {
      const content = asString(paragraph.content)?.trim();
      if (!content || usedParagraphContents.has(content)) {
        return false;
      }

      return matcher.patterns.some((pattern) => content.includes(pattern));
    });

    if (!match) return null;

    const content = asString(match.content)?.trim();
    if (!content) return null;

    usedParagraphContents.add(content);

    return {
      name: matcher.name,
      content,
      geometry: getPolygon(match.boundingRegions),
    };
  }).filter(isDefined);
}

function resolveMode(data: unknown): RenderMode | null {
  const dataObject = asObject(data);
  if (!dataObject) return null;

  const hasBestFields = asObject(asObject(asArray(dataObject.documents)[0])?.fields);
  if (hasBestFields) return "best";

  const modelId = asString(dataObject.modelId);
  if (modelId === "prebuilt-read") return "base";

  return null;
}

function getConfidenceTone(confidence?: number): ConfidenceTone {
  if (typeof confidence !== "number") return "unknown";
  if (confidence >= 0.9) return "high";
  if (confidence >= 0.75) return "medium";
  return "low";
}

function getConfidenceStyles(tone: ConfidenceTone): string {
  if (tone === "high") return "bg-emerald-500";
  if (tone === "medium") return "bg-amber-500";
  if (tone === "low") return "bg-rose-500";
  return "bg-slate-400";
}

export default function InspectorPanel({ data, error }: InspectorPanelProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>("fields");
  const mode = useMemo(() => resolveMode(data), [data]);
  const fields = useMemo(() => {
    if (mode === "best") return extractBestFields(data);
    if (mode === "base") return extractBaseFields(data);
    return [];
  }, [data, mode]);

  return (
    <div className="retro-crt-panel flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-sm border-4 border-retro-green-800 bg-white shadow-[4px_4px_0_0_rgba(13,53,24,0.45)]">
      <div className="flex border-b-4 border-retro-green-800 bg-retro-green-100">
        <button
          type="button"
          onClick={() => setActiveTab("fields")}
          className={`flex-1 px-3 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${
            activeTab === "fields"
              ? "border-b-4 border-retro-green-800 bg-retro-green-700 text-white"
              : "text-retro-green-800 hover:bg-retro-green-200/80"
          }`}
        >
          Fields
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("result")}
          className={`flex-1 px-3 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${
            activeTab === "result"
              ? "border-b-4 border-retro-green-800 bg-retro-green-700 text-white"
              : "text-retro-green-800 hover:bg-retro-green-200/80"
          }`}
        >
          Result
        </button>
      </div>

      <div
        className={`scanlines flex-1 p-4 ${
          activeTab === "result"
            ? "flex min-h-0 flex-col overflow-hidden"
            : "overflow-auto"
        }`}
      >
        {activeTab === "fields" ? (
          <div className="flex h-full flex-col gap-3">
            <div className="rounded-sm border-2 border-retro-green-400 bg-retro-green-50 p-3 shadow-[inset_2px_2px_0_rgba(255,255,255,0.5)]">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-retro-green-600">
                Detected mode
              </p>
              <p className="mt-1 font-mono text-xs text-retro-green-800">
                {mode === "best"
                  ? "Run analysis (best)"
                  : mode === "base"
                    ? "Run analysis (base)"
                    : "Run analysis to populate fields"}
              </p>
            </div>
            <div className="rounded-sm border-2 border-retro-green-400 bg-retro-green-50 p-3 shadow-[inset_2px_2px_0_rgba(255,255,255,0.5)]">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-retro-green-600">
                Fields
              </p>
              {error ? (
                <p className="mt-2 font-mono text-xs text-rose-700">{error}</p>
              ) : fields.length === 0 ? (
                <p className="mt-2 font-mono text-xs text-retro-green-800">
                  No extracted fields available yet.
                </p>
              ) : (
                <div className="mt-3 flex flex-col gap-2">
                  {fields.map((field) => {
                    const tone = getConfidenceTone(field.confidence);

                    return (
                      <div
                        key={`${field.name}:${field.content}`}
                        className="rounded-sm border-2 border-retro-green-300 bg-white p-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-retro-green-700">
                            {field.name}
                          </p>
                          {mode === "best" && (
                            <div className="flex items-center gap-2">
                              <span
                                className={`inline-block h-2.5 w-2.5 rounded-full ${getConfidenceStyles(
                                  tone,
                                )}`}
                                title="Confidence status"
                              />
                              <span className="font-mono text-[10px] text-retro-green-800">
                                {typeof field.confidence === "number"
                                  ? `${(field.confidence * 100).toFixed(1)}%`
                                  : "n/a"}
                              </span>
                            </div>
                          )}
                        </div>
                        <p className="mt-1 font-mono text-xs text-retro-green-900">
                          {field.content}
                        </p>
                        {mode === "base" && field.geometry && (
                          <p className="mt-1 break-all font-mono text-[10px] text-retro-green-700">
                            geometry: [{field.geometry.join(", ")}]
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          <JsonViewer data={data} error={error} />
        )}
      </div>
    </div>
  );
}
