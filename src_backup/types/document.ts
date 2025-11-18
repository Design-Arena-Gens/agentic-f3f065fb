export interface DocumentMetrics {
  wordCount: number;
  sentenceCount: number;
  avgSentenceLength: number;
  longestSentence: number;
  readability: {
    fleschReadingEase: number;
    fogIndex: number;
    complexSentenceRatio: number;
  };
  passiveVoiceRatio: number;
  technicalDensity: number;
  jargonTerms: string[];
}

export interface ImprovementSuggestion {
  category:
    | "structure"
    | "clarity"
    | "enforceability"
    | "scope"
    | "language"
    | "consistency";
  issue: string;
  recommendation: string;
  priority: "low" | "medium" | "high";
}

export interface DraftSection {
  heading: string;
  content: string;
}

export interface ClaimsDraft {
  independent: string;
  dependent: string[];
}

export interface DocumentImprovement {
  normalizedText: string;
  refinedSummary: string;
  enhancedClaims: ClaimsDraft;
  recommendedSections: DraftSection[];
  embodimentIdeas: string[];
}

export interface ProcessedDocument {
  name: string;
  size: number;
  mimeType: string;
  textPreview: string;
  metrics: DocumentMetrics;
  suggestions: ImprovementSuggestion[];
  improvement: DocumentImprovement;
}

export interface DocumentAnalysisResponse {
  documents: ProcessedDocument[];
  combinedFindings: {
    dominantConcepts: string[];
    structuralGaps: string[];
    claimOpportunities: string[];
  };
}

