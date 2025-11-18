import { NextResponse } from "next/server";
import { z } from "zod";
import { aggregatePriorArt } from "../../../lib/patentSources";

const requestSchema = z.object({
  query: z.string().min(2),
  filters: z
    .object({
      assignee: z.string().optional(),
      classification: z.string().optional(),
      startYear: z.number().optional(),
      endYear: z.number().optional(),
      keywords: z.array(z.string()).optional(),
    })
    .optional(),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = requestSchema.parse(json);
    const response = await aggregatePriorArt(payload.query, payload.filters);
    return NextResponse.json(response);
  } catch (error: unknown) {
    console.error("Prior art search error", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request", details: error.issues },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Failed to retrieve prior art. Please retry." },
      { status: 502 },
    );
  }
}

