import type { PriorArtAnalytics } from "./patent";

interface DocumentSignal {
  name: string;
  metrics: {
    jargonTerms: string[];
  };
  improvement: {
    enhancedClaims: {
      independent: string;
      dependent: string[];
    };
  };
}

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
  sourceDocuments?: DocumentSignal[];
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
