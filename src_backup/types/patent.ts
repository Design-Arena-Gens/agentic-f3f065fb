export type PatentSource = "uspto" | "google" | "wipo";

export interface SearchFilters {
  assignee?: string;
  classification?: string;
  startYear?: number;
  endYear?: number;
  keywords?: string[];
}

export interface PatentRecord {
  id: string;
  title: string;
  abstract: string;
  publicationDate?: string;
  filingDate?: string;
  priorityDate?: string;
  assignees: string[];
  inventors: string[];
  classifications: string[];
  jurisdictions: string[];
  source: PatentSource;
  score?: number;
  link?: string;
  highlights?: string[];
  figures?: string[];
  pdfUrl?: string;
}

export interface SourceBucket {
  source: PatentSource;
  results: PatentRecord[];
  fetchedAt: string;
}

export interface PriorArtInsight {
  theme: string;
  detail: string;
  confidence: "low" | "medium" | "high";
  supportingEvidence?: string[];
}

export interface OpportunityMatrix {
  differentiationAngles: string[];
  riskyAreas: string[];
  strategicClaims: string[];
}

export interface PriorArtAnalytics {
  keywordFrequency: { term: string; weight: number }[];
  leadingAssignees: { name: string; count: number }[];
  ipcHotspots: { code: string; count: number }[];
  temporalDistribution: { year: number; count: number }[];
  noveltySignals: string[];
  insights: PriorArtInsight[];
  opportunities: OpportunityMatrix;
}

export interface PriorArtResponse {
  buckets: SourceBucket[];
  analytics: PriorArtAnalytics;
}

