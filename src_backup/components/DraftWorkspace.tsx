"use client";

import { useMemo, useState } from "react";
import type { DraftSectionPayload } from "../types/draft";
import type { PriorArtResponse } from "../types/patent";
import type { ProcessedDocument } from "../types/document";

interface DraftWorkspaceProps {
  priorArt: PriorArtResponse | null;
  documents: ProcessedDocument[];
}

const SectionCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="rounded-3xl border border-slate-200 bg-white/95 p-6 shadow-sm">
    <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
      {title}
    </h3>
    <div className="mt-3 space-y-3 text-sm text-slate-700">{children}</div>
  </div>
);

const TextareaField = ({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) => (
  <label className="block space-y-2">
    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
      {label}
    </span>
    <textarea
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
      rows={3}
    />
  </label>
);

const InputField = ({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) => (
  <label className="block space-y-2">
    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
      {label}
    </span>
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
    />
  </label>
);

export const DraftWorkspace = ({
  priorArt,
  documents,
}: DraftWorkspaceProps) => {
  const [title, setTitle] = useState("");
  const [technicalField, setTechnicalField] = useState("");
  const [problem, setProblem] = useState("");
  const [solution, setSolution] = useState("");
  const [components, setComponents] = useState<string>("");
  const [advantages, setAdvantages] = useState<string>("");
  const [useCases, setUseCases] = useState<string>("");
  const [differentiators, setDifferentiators] = useState<string>("");
  const [jurisdictions, setJurisdictions] = useState<string>("US, EP, CN");
  const [keywords, setKeywords] = useState<string>("");
  const [tone, setTone] = useState<"conservative" | "balanced" | "aggressive">(
    "balanced",
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftSectionPayload | null>(null);

  const autoKeywords = useMemo(() => {
    if (!priorArt) return "";
    return priorArt.analytics.keywordFrequency
      .slice(0, 6)
      .map((item) => item.term)
      .join(", ");
  }, [priorArt]);

  const autoDifferentiators = useMemo(() => {
    if (!priorArt) return "";
    return priorArt.analytics.opportunities.differentiationAngles
      .slice(0, 3)
      .join(", ");
  }, [priorArt]);

  const autoComponents = useMemo(() => {
    if (!documents.length) return "";
    const topTerms = documents
      .flatMap((doc) => doc.metrics.jargonTerms.slice(0, 2))
      .slice(0, 6);
    return topTerms.join(", ");
  }, [documents]);

  const parseList = (input: string) =>
    input
      .split(/[,;\n]+/)
      .map((item) => item.trim())
      .filter(Boolean);

  const buildPayload = () => ({
    title,
    inventorNames: [],
    technicalField,
    problemStatement: problem,
    solutionOverview: solution,
    keyComponents: parseList(components),
    advantages: parseList(advantages),
    useCases: parseList(useCases),
    differentiators: parseList(differentiators),
    targetJurisdictions: parseList(jurisdictions),
    keywords: parseList(keywords),
    tone,
    priorArt: priorArt?.analytics,
    sourceDocuments: documents,
  });

  const handleGenerate = async () => {
    if (!title || !technicalField || !problem || !solution) {
      setError("Complete the highlighted core fields before generating.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/patent-draft", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(buildPayload()),
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error ?? "Generation failed");
      }

      const data = (await response.json()) as DraftSectionPayload;
      setDraft(data);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Unable to generate draft output.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAutofill = () => {
    if (autoKeywords) setKeywords(autoKeywords);
    if (autoDifferentiators) setDifferentiators(autoDifferentiators);
    if (autoComponents) setComponents(autoComponents);
  };

  return (
    <section className="space-y-8 rounded-4xl border border-slate-200 bg-slate-900/95 p-8 text-white shadow-lg backdrop-blur">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-white/60">
          Step 3
        </p>
        <h2 className="text-2xl font-semibold">Drafting Studio</h2>
        <p className="text-sm text-white/70">
          Blend prior art intelligence with uploaded materials to produce claim-ready patent content ready for attorney review.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <InputField
          label="Working Title"
          value={title}
          onChange={setTitle}
          placeholder="Autonomous compliance orchestrator"
        />
        <InputField
          label="Technical Field"
          value={technicalField}
          onChange={setTechnicalField}
          placeholder="Edge computing orchestration"
        />
        <TextareaField
          label="Problem Statement"
          value={problem}
          onChange={setProblem}
          placeholder="Describe the pain point the invention addresses."
        />
        <TextareaField
          label="Solution Overview"
          value={solution}
          onChange={setSolution}
          placeholder="Outline the inventive approach in broad terms."
        />
        <TextareaField
          label="Key Components"
          value={components}
          onChange={setComponents}
          placeholder="controller module, analytics engine, compliance ledger"
        />
        <TextareaField
          label="Advantages"
          value={advantages}
          onChange={setAdvantages}
          placeholder="reduced lead time, automated compliance validation"
        />
        <TextareaField
          label="Use Cases"
          value={useCases}
          onChange={setUseCases}
          placeholder="mission-critical deployments, regulated industries"
        />
        <TextareaField
          label="Differentiators"
          value={differentiators}
          onChange={setDifferentiators}
          placeholder="policy-driven automation, zero-trust telemetry"
        />
        <InputField
          label="Target Jurisdictions"
          value={jurisdictions}
          onChange={setJurisdictions}
          placeholder="US, EP, CN"
        />
        <InputField
          label="Keywords"
          value={keywords}
          onChange={setKeywords}
          placeholder="auto-filled from prior art"
        />
        <label className="block space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-white/60">
            Tone
          </span>
          <select
            value={tone}
            onChange={(event) =>
              setTone(event.target.value as typeof tone)
            }
            className="w-full rounded-3xl border border-white/10 bg-white/10 px-4 py-2.5 text-sm text-white outline-none transition focus:border-white/50 focus:ring-2 focus:ring-white/40"
          >
            <option value="conservative">Conservative</option>
            <option value="balanced">Balanced</option>
            <option value="aggressive">Aggressive</option>
          </select>
        </label>
        <div className="flex items-end justify-end gap-3">
          <button
            type="button"
            onClick={handleAutofill}
            className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/80 transition hover:border-white/40 hover:text-white"
          >
            Autofill from Research
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleGenerate}
            className="rounded-full bg-white px-6 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 disabled:opacity-70"
          >
            {loading ? "Building patent draft…" : "Generate Draft"}
          </button>
        </div>
      </div>

      {error ? (
        <p className="rounded-2xl border border-rose-300 bg-rose-100/20 px-4 py-3 text-sm text-rose-200">
          {error}
        </p>
      ) : null}

      {draft ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <SectionCard title="Abstract">
            <p>{draft.abstract}</p>
          </SectionCard>
          <SectionCard title="Background">
            <p>{draft.background}</p>
          </SectionCard>
          <SectionCard title="Summary">
            <p>{draft.summary}</p>
          </SectionCard>
          <SectionCard title="Detailed Description">
            <ol className="list-decimal space-y-2 pl-6">
              {draft.detailedDescription.map((paragraph, idx) => (
                <li key={`detail-${idx}`}>{paragraph}</li>
              ))}
            </ol>
          </SectionCard>
          <SectionCard title="Embodiments">
            <ul className="space-y-2">
              {draft.embodiments.map((embodiment, idx) => (
                <li key={`embodiment-${idx}`}>{embodiment}</li>
              ))}
            </ul>
          </SectionCard>
          <SectionCard title="Claim Strategy">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Independent Claims
              </p>
              <ul className="mt-2 space-y-2">
                {draft.claimStrategy.independentClaims.map((claim, idx) => (
                  <li key={`ind-${idx}`}>{claim}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Dependent Claims
              </p>
              <ul className="mt-2 space-y-2">
                {draft.claimStrategy.dependentClaims.map((claim, idx) => (
                  <li key={`dep-${idx}`}>{claim}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Fallback Positions
              </p>
              <ul className="mt-2 space-y-2">
                {draft.claimStrategy.fallbackPositions.map((item, idx) => (
                  <li key={`fallback-${idx}`}>{item}</li>
                ))}
              </ul>
            </div>
          </SectionCard>
          <SectionCard title="Glossary">
            <ul className="space-y-2">
              {draft.glossary.map((item) => (
                <li key={item.term}>
                  <span className="font-semibold">{item.term}</span>:{" "}
                  {item.definition}
                </li>
              ))}
            </ul>
          </SectionCard>
          <SectionCard title="Diagram Prompts">
            <ul className="space-y-2">
              {draft.diagramPrompts.map((prompt, idx) => (
                <li key={`prompt-${idx}`}>{prompt}</li>
              ))}
            </ul>
          </SectionCard>
          <SectionCard title="Brainstorming Ideas">
            <ul className="space-y-2">
              {draft.brainstormingIdeas.map((idea, idx) => (
                <li key={`idea-${idx}`}>{idea}</li>
              ))}
            </ul>
          </SectionCard>
          <SectionCard title="Prosecution Notes">
            <ul className="space-y-2">
              {draft.prosecutionNotes.map((note, idx) => (
                <li key={`note-${idx}`}>{note}</li>
              ))}
            </ul>
          </SectionCard>
        </div>
      ) : null}
    </section>
  );
};

