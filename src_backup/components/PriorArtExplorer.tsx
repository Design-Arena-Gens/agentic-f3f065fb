/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useMemo, useState } from "react";
import type {
  PriorArtAnalytics,
  PriorArtResponse,
  SourceBucket,
} from "../types/patent";

interface PriorArtExplorerProps {
  value: PriorArtResponse | null;
  onChange: (data: PriorArtResponse) => void;
}

const badgeColor = (source: SourceBucket["source"]) => {
  switch (source) {
    case "uspto":
      return "bg-amber-100 text-amber-900 border border-amber-200";
    case "google":
      return "bg-blue-100 text-blue-900 border border-blue-200";
    case "wipo":
      return "bg-emerald-100 text-emerald-900 border border-emerald-200";
    default:
      return "bg-slate-100 text-slate-900 border border-slate-200";
  }
};

const StatCard = ({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "blue" | "emerald" | "slate";
}) => {
  const base =
    accent === "blue"
      ? "bg-blue-950 text-blue-50"
      : accent === "emerald"
        ? "bg-emerald-950 text-emerald-50"
        : "bg-slate-950 text-slate-50";
  return (
    <div className={`rounded-2xl border border-white/10 p-4 ${base}`}>
      <p className="text-sm/5 uppercase tracking-wide text-white/70">{label}</p>
      <p className="mt-2 text-lg font-semibold">{value}</p>
    </div>
  );
};

const InsightList = ({ analytics }: { analytics: PriorArtAnalytics }) => (
  <div className="rounded-3xl border border-slate-200 bg-white/70 p-6 shadow-sm backdrop-blur">
    <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
      Key Insights
    </h3>
    <ul className="mt-4 space-y-3">
      {analytics.insights.map((insight, idx) => (
        <li
          key={`${insight.theme}-${idx}`}
          className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4"
        >
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {insight.theme}
          </span>
          <p className="mt-2 text-sm text-slate-700">{insight.detail}</p>
        </li>
      ))}
    </ul>
    <div className="mt-6 grid gap-3 sm:grid-cols-3">
      <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 text-sm text-emerald-900">
        <p className="font-semibold uppercase tracking-wide text-emerald-700">
          Differentiation
        </p>
        <ul className="mt-2 space-y-1 text-emerald-800">
          {analytics.opportunities.differentiationAngles.map((item, idx) => (
            <li key={`diff-${idx}`}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-3 text-sm text-amber-900">
        <p className="font-semibold uppercase tracking-wide text-amber-700">
          Risk Areas
        </p>
        <ul className="mt-2 space-y-1 text-amber-800">
          {analytics.opportunities.riskyAreas.map((item, idx) => (
            <li key={`risk-${idx}`}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-sm text-sky-900">
        <p className="font-semibold uppercase tracking-wide text-sky-700">
          Claim Strategy
        </p>
        <ul className="mt-2 space-y-1 text-sky-800">
          {analytics.opportunities.strategicClaims.map((item, idx) => (
            <li key={`claim-${idx}`}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  </div>
);

const ResultCard = ({ bucket }: { bucket: SourceBucket }) => (
  <div className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm backdrop-blur">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeColor(bucket.source)}`}>
        {bucket.source.toUpperCase()}
      </span>
      <span className="text-xs uppercase tracking-wide text-slate-400">
        Retrieved {new Date(bucket.fetchedAt).toLocaleTimeString()}
      </span>
    </div>
    <ul className="mt-5 space-y-5">
      {bucket.results.map((record) => (
        <li key={record.id} className="group rounded-2xl border border-slate-100 bg-slate-50/60 p-4 transition hover:border-slate-200 hover:bg-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <a
                href={record.link}
                target="_blank"
                rel="noreferrer"
                className="text-base font-semibold text-slate-800 transition group-hover:text-slate-900"
              >
                {record.title}
              </a>
              <p className="mt-1 text-xs uppercase tracking-wide text-slate-400">
                {record.publicationDate ?? "Undated"} · {record.jurisdictions.join(", ")}
              </p>
            </div>
            {record.pdfUrl ? (
              <a
                href={record.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-200"
              >
                PDF
              </a>
            ) : null}
          </div>
          <p className="mt-3 text-sm text-slate-600 line-clamp-3">
            {record.abstract}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            {record.assignees.slice(0, 3).map((assignee) => (
              <span key={`${record.id}-${assignee}`} className="rounded-full bg-slate-200 px-2 py-1">
                {assignee}
              </span>
            ))}
            {record.classifications.slice(0, 3).map((code) => (
              <span key={`${record.id}-${code}`} className="rounded-full bg-slate-900 px-2 py-1 font-semibold text-white">
                {code}
              </span>
            ))}
          </div>
        </li>
      ))}
    </ul>
  </div>
);

export const PriorArtExplorer = ({
  value,
  onChange,
}: PriorArtExplorerProps) => {
  const [query, setQuery] = useState("");
  const [assignee, setAssignee] = useState("");
  const [classification, setClassification] = useState("");
  const [startYear, setStartYear] = useState("");
  const [endYear, setEndYear] = useState("");
  const [keywords, setKeywords] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyticsSummary = useMemo(() => {
    if (!value) return null;
    const total = value.buckets.reduce(
      (acc, bucket) => acc + bucket.results.length,
      0,
    );
    return {
      total,
      topAssignee: value.analytics.leadingAssignees[0]?.name ?? "—",
      hottestIPC: value.analytics.ipcHotspots[0]?.code ?? "—",
    };
  }, [value]);

  const handleSearch = async () => {
    if (!query.trim()) {
      setError("Provide a focus keyword or phrase.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/prior-art", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query,
          filters: {
            assignee: assignee || undefined,
            classification: classification || undefined,
            startYear: startYear ? Number.parseInt(startYear, 10) : undefined,
            endYear: endYear ? Number.parseInt(endYear, 10) : undefined,
            keywords: keywords
              ? keywords
                  .split(",")
                  .map((token) => token.trim())
                  .filter(Boolean)
              : undefined,
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Search failed");
      }

      const data = (await response.json()) as PriorArtResponse;
      onChange(data);
    } catch (err) {
      console.error(err);
      setError(
        "Unable to retrieve prior art at the moment. Please retry with refined filters.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-8 rounded-4xl border border-slate-200 bg-slate-50/80 p-8 shadow-sm backdrop-blur">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Step 1
        </p>
        <h2 className="text-2xl font-semibold text-slate-900">
          Prior Art Radar
        </h2>
        <p className="text-sm text-slate-600">
          Query USPTO, WIPO, and Google Patents simultaneously. Insights feed
          the drafting workspace downstream.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-5">
        <div className="md:col-span-2 space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Focus query
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="e.g. federated drone swarm coordination"
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </label>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Assignee focus (optional)
            <input
              value={assignee}
              onChange={(event) => setAssignee(event.target.value)}
              placeholder="Target assignee"
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </label>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Classification
            <input
              value={classification}
              onChange={(event) => setClassification(event.target.value)}
              placeholder="e.g. G06F"
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </label>
        </div>
        <div className="md:col-span-3 grid gap-3 md:grid-cols-3">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Start Year
            <input
              value={startYear}
              onChange={(event) => setStartYear(event.target.value)}
              placeholder="2018"
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </label>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            End Year
            <input
              value={endYear}
              onChange={(event) => setEndYear(event.target.value)}
              placeholder="2025"
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </label>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Additional Keywords
            <input
              value={keywords}
              onChange={(event) => setKeywords(event.target.value)}
              placeholder="comma separated"
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </label>
        </div>
      </div>

      {error ? (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <button
        type="button"
        onClick={handleSearch}
        disabled={loading}
        className="inline-flex items-center justify-center rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Scanning patent landscape…" : "Run landscape search"}
      </button>

      {value ? (
        <div className="space-y-6">
          {analyticsSummary ? (
            <div className="grid gap-4 md:grid-cols-3">
              <StatCard
                label="Total Results"
                value={`${analyticsSummary.total}`}
                accent="slate"
              />
              <StatCard
                label="Top Assignee"
                value={analyticsSummary.topAssignee}
                accent="blue"
              />
              <StatCard
                label="Leading IPC"
                value={analyticsSummary.hottestIPC}
                accent="emerald"
              />
            </div>
          ) : null}
          <InsightList analytics={value.analytics} />
          <div className="space-y-4">
            {value.buckets.map((bucket) => (
              <ResultCard key={bucket.source} bucket={bucket} />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
};

