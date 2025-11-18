"use client";

import { useState } from "react";
import { PriorArtExplorer } from "../components/PriorArtExplorer";
import { DocumentImprover } from "../components/DocumentImprover";
import { DraftWorkspace } from "../components/DraftWorkspace";
import type { PriorArtResponse } from "../types/patent";
import type {
  DocumentAnalysisResponse,
  ProcessedDocument,
} from "../types/document";

export default function Home() {
  const [priorArt, setPriorArt] = useState<PriorArtResponse | null>(null);
  const [documents, setDocuments] = useState<ProcessedDocument[]>([]);
  const [combinedFindings, setCombinedFindings] =
    useState<DocumentAnalysisResponse["combinedFindings"] | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-sky-100/40 to-slate-200 py-16 text-slate-900">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 pb-24">
        <section className="rounded-4xl border border-slate-200 bg-white/80 p-10 shadow-lg backdrop-blur">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                AI Patent Writer
              </p>
              <h1 className="text-4xl font-semibold text-slate-900">
                Draft prosecution-ready patents with research-grade intelligence
              </h1>
              <p className="text-sm text-slate-600">
                The workspace aligns prior art reconnaissance, document
                refinement, and patent drafting into a single flow. Generate
                polished abstracts, background sections, detailed embodiments,
                and claim strategies ready for attorney review.
              </p>
            </div>
            {combinedFindings ? (
              <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-5 text-sm text-slate-600">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Research Signals
                </p>
                <ul className="mt-3 space-y-1">
                  <li>
                    Dominant: {combinedFindings.dominantConcepts.join(", ")}
                  </li>
                  <li>
                    Gaps: {combinedFindings.structuralGaps.join("; ")}
                  </li>
                </ul>
              </div>
            ) : null}
          </div>
        </section>

        <PriorArtExplorer value={priorArt} onChange={setPriorArt} />

        <DocumentImprover
          value={documents}
          onChange={(docs, combined) => {
            setDocuments(docs);
            setCombinedFindings(combined);
          }}
        />

        <DraftWorkspace priorArt={priorArt} documents={documents} />
      </main>
    </div>
  );
}

