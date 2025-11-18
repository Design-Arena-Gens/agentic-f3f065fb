"use client";

import { useRef, useState } from "react";
import type {
  DocumentAnalysisResponse,
  ProcessedDocument,
} from "../types/document";

interface DocumentImproverProps {
  value: ProcessedDocument[];
  onChange: (documents: ProcessedDocument[], combined: DocumentAnalysisResponse["combinedFindings"]) => void;
}

const formatBytes = (bytes: number) => {
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIdx = 0;
  while (size >= 1024 && unitIdx < units.length - 1) {
    size /= 1024;
    unitIdx += 1;
  }
  return `${size.toFixed(1)} ${units[unitIdx]}`;
};

const MetricChip = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-full border border-slate-200 bg-white px-4 py-1 text-xs font-semibold text-slate-600 shadow-sm">
    <span className="uppercase tracking-wide text-slate-400">{label}</span>{" "}
    {value}
  </div>
);

export const DocumentImprover = ({
  value,
  onChange,
}: DocumentImproverProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [combined, setCombined] =
    useState<DocumentAnalysisResponse["combinedFindings"] | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append("files", file);
    });

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error ?? "Upload failed");
      }

      const data = (await response.json()) as DocumentAnalysisResponse;
      setCombined(data.combinedFindings);
      onChange(data.documents, data.combinedFindings);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to process the uploaded documents.",
      );
    } finally {
      setLoading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragActive(false);
    const files = event.dataTransfer?.files;
    handleFiles(files);
  };

  return (
    <section className="space-y-8 rounded-4xl border border-slate-200 bg-white/90 p-8 shadow-sm backdrop-blur">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Step 2
        </p>
        <h2 className="text-2xl font-semibold text-slate-900">
          Upload and Refine Draft Materials
        </h2>
        <p className="text-sm text-slate-600">
          Drop existing specifications, invention disclosures, or claims. The
          assistant produces metrics, structural improvements, and strengthened
          claim language.
        </p>
      </header>

      <label
        onDragOver={(event) => {
          event.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-12 text-center transition ${dragActive ? "border-slate-500 bg-slate-100/80" : "border-slate-300 bg-slate-50/60"}`}
      >
        <input
          type="file"
          ref={inputRef}
          onChange={(event) => handleFiles(event.target.files)}
          multiple
          accept=".pdf,.docx,.txt,.md"
          className="hidden"
        />
        <div className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white">
          Upload Draft Assets
        </div>
        <p className="mt-4 text-sm text-slate-500">
          Supports PDF, DOCX, TXT. Up to 10MB per file.
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-6 rounded-full border border-slate-900 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white"
        >
          Browse Files
        </button>
      </label>

      {loading ? (
        <p className="rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-600">
          Processing documents… extracting structured insights.
        </p>
      ) : null}

      {error ? (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      {combined ? (
        <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-6">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Combined Findings
          </h3>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Dominant Concepts
              </p>
              <ul className="mt-2 space-y-1 text-sm text-slate-600">
                {combined.dominantConcepts.map((concept) => (
                  <li key={`concept-${concept}`}>• {concept}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Structural Gaps
              </p>
              <ul className="mt-2 space-y-1 text-sm text-slate-600">
                {combined.structuralGaps.map((gap) => (
                  <li key={`gap-${gap}`}>• {gap}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Claim Opportunities
              </p>
              <ul className="mt-2 space-y-1 text-sm text-slate-600">
                {combined.claimOpportunities.map((opp) => (
                  <li key={`opp-${opp.slice(0, 20)}`}>• {opp}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      {value.length > 0 ? (
        <div className="space-y-6">
          {value.map((document) => (
            <div
              key={document.name}
              className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50/70 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {document.name}
                  </h3>
                  <p className="text-xs uppercase tracking-wide text-slate-400">
                    {formatBytes(document.size)} ·{" "}
                    {document.mimeType || "unknown type"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <MetricChip
                    label="Words"
                    value={`${document.metrics.wordCount}`}
                  />
                  <MetricChip
                    label="Sentences"
                    value={`${document.metrics.sentenceCount}`}
                  />
                  <MetricChip
                    label="Flesch"
                    value={`${document.metrics.readability.fleschReadingEase}`}
                  />
                  <MetricChip
                    label="Fog"
                    value={`${document.metrics.readability.fogIndex}`}
                  />
                </div>
              </div>

              <p className="text-sm text-slate-600">
                {document.textPreview}…
              </p>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Improvement Plan
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    {document.suggestions.map((suggestion, idx) => (
                      <li key={`${document.name}-suggestion-${idx}`}>
                        <span className="font-semibold uppercase tracking-wide text-xs text-slate-400">
                          {suggestion.category}
                        </span>
                        <p>{suggestion.issue}</p>
                        <p className="text-slate-500">
                          Recommendation: {suggestion.recommendation}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Enhanced Claims
                  </p>
                  <p className="mt-3 text-sm text-slate-700">
                    {document.improvement.enhancedClaims.independent}
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    {document.improvement.enhancedClaims.dependent.map(
                      (claim, idx) => (
                        <li key={`${document.name}-claim-${idx}`}>{claim}</li>
                      ),
                    )}
                  </ul>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Embodiment Ideas
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    {document.improvement.embodimentIdeas.map(
                      (idea, idx) => (
                        <li key={`${document.name}-idea-${idx}`}>{idea}</li>
                      ),
                    )}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
};

