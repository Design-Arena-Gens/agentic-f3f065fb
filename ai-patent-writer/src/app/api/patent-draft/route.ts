import { NextResponse } from "next/server";
import { z } from "zod";
import { buildPatentDraft } from "../../../lib/draftGenerator";

const metricsSchema = z.object({
  jargonTerms: z.array(z.string()),
});

const processedDocSchema = z.object({
  name: z.string(),
  metrics: metricsSchema,
  improvement: z.object({
    enhancedClaims: z.object({
      independent: z.string(),
      dependent: z.array(z.string()),
    }),
  }),
});

const analyticsSchema = z.object({
  keywordFrequency: z.array(
    z.object({
      term: z.string(),
      weight: z.number(),
    }),
  ),
  leadingAssignees: z.array(
    z.object({
      name: z.string(),
      count: z.number(),
    }),
  ),
  ipcHotspots: z.array(
    z.object({
      code: z.string(),
      count: z.number(),
    }),
  ),
  temporalDistribution: z.array(
    z.object({
      year: z.number(),
      count: z.number(),
    }),
  ),
  noveltySignals: z.array(z.string()),
  insights: z.array(
    z.object({
      theme: z.string(),
      detail: z.string(),
      confidence: z.enum(["low", "medium", "high"]),
    }),
  ),
  opportunities: z.object({
    differentiationAngles: z.array(z.string()),
    riskyAreas: z.array(z.string()),
    strategicClaims: z.array(z.string()),
  }),
});

const requestSchema = z.object({
  title: z.string().min(3),
  inventorNames: z.array(z.string()).default([]),
  technicalField: z.string().min(3),
  problemStatement: z.string().min(3),
  solutionOverview: z.string().min(3),
  keyComponents: z.array(z.string()).default([]),
  advantages: z.array(z.string()).default([]),
  useCases: z.array(z.string()).default([]),
  differentiators: z.array(z.string()).default([]),
  targetJurisdictions: z.array(z.string()).default([]),
  keywords: z.array(z.string()).default([]),
  tone: z.enum(["conservative", "balanced", "aggressive"]).default("balanced"),
  priorArt: analyticsSchema.optional(),
  sourceDocuments: z.array(processedDocSchema).optional(),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = requestSchema.parse(json);
    const draft = buildPatentDraft(payload);
    return NextResponse.json(draft);
  } catch (error) {
    console.error("Patent draft generation error", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request", details: error.issues },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "Failed to build patent draft" },
      { status: 500 },
    );
  }
}
