import type { PriorArtAnalytics } from "./patent";
import type { ProcessedDocument } from "./document";

export interface DraftInputPayload {
  title: string;
  inventorNames: string[];
  technicalField: string;
  problemStatement: string;
  solutionOverview: string;
  keyComponents: string[];
  advantages: string[];
  useCases: string[];
  differentiators: string[];
  targetJurisdictions: string[];
  keywords: string[];
  tone?: "conservative" | "balanced" | "aggressive";
  priorArt?: PriorArtAnalytics;
  sourceDocuments?: ProcessedDocument[];
}

export interface DraftSectionPayload {
  abstract: string;
  background: string;
  summary: string;
  detailedDescription: string[];
  embodiments: string[];
  claimStrategy: {
    independentClaims: string[];
    dependentClaims: string[];
    fallbackPositions: string[];
  };
  glossary: { term: string; definition: string }[];
  diagramPrompts: string[];
  brainstormingIdeas: string[];
  prosecutionNotes: string[];
}

